import { DatePipe } from '@angular/common';
import {
	Component,
	computed,
	effect,
	inject,
	input,
	output,
	signal,
	untracked,
} from '@angular/core';
import { form, FormField, maxLength } from '@angular/forms/signals';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { getApp } from '../../feature/edudb/edudb.queries';
import {
	type AppPerson,
	type Report,
	REPORT_KIND_LABELS,
	REPORT_STATUS_LABELS,
	REPORT_TEXT_LIMIT,
	type ReportMessage,
	type ReportStatus,
	type ReportWriter,
} from '../../feature/reports/report.models';
import { ReportsService } from '../../feature/reports/reports.service';

/** One message to the people of an app: where it came from, its answers, and a field to write the next one. */
@Component({
	selector: 'app-report-thread',
	imports: [DatePipe, FormField, TranslateDirective],
	templateUrl: './report-thread.component.html',
})
export class ReportThreadComponent {
	private readonly _reports = inject(ReportsService);

	readonly report = input.required<Report>();
	/** Who writes here: the learner on the Ask page, a person of the app in the inbox. */
	readonly writer = input.required<ReportWriter>();
	/** The people of the app, for the names on the answers. */
	readonly people = input<AppPerson[]>([]);
	/** The report was answered, closed, opened again or deleted: the list has to be read again. */
	readonly changed = output<void>();

	protected readonly limit = REPORT_TEXT_LIMIT;
	protected readonly kinds = REPORT_KIND_LABELS;
	protected readonly statuses = REPORT_STATUS_LABELS;
	protected readonly draft = signal({ text: '' });
	protected readonly replyForm = form(this.draft, (fields) =>
		maxLength(fields.text, REPORT_TEXT_LIMIT),
	);
	protected readonly messages = signal<ReportMessage[]>([]);
	protected readonly failed = signal(false);
	protected readonly busy = signal(false);
	protected readonly confirming = signal(false);
	protected readonly error = signal(false);
	/** The page in the app the message is about. The path was checked, so it stays inside the app. */
	protected readonly link = computed(() => {
		const { app, path } = this.report();
		const url = getApp(app)?.url;

		return url && path ? url + path : '';
	});
	private readonly _key = computed(() => `${this.report().app}/${this.report().id}`);
	private readonly _names = computed(
		() => new Map(this.people().map((person) => [person.uid, person.name])),
	);

	constructor() {
		// the list is read again after every change: only another report starts over
		effect((cleanup) => {
			this._key();
			let stop: (() => void) | undefined;
			let disposed = false;

			cleanup(() => {
				disposed = true;
				stop?.();
			});
			this.draft.set({ text: '' });
			this.messages.set([]);
			this.failed.set(false);
			this.error.set(false);
			this.confirming.set(false);
			void this._reports
				.watchMessages(
					untracked(this.report),
					(messages) => {
						if (!disposed) this.messages.set(messages);
					},
					() => {
						if (!disposed) this.failed.set(true);
					},
				)
				.then((unsubscribe) => {
					if (disposed) unsubscribe();
					else stop = unsubscribe;
				})
				.catch(() => {
					if (!disposed) this.failed.set(true);
				});
		});
	}

	protected author(message: ReportMessage): string {
		return this._names().get(message.uid) ?? 'EduDB team';
	}

	protected send(event: Event) {
		event.preventDefault();
		const text = this.draft().text.trim();

		if (!text || text.length > this.limit) return;

		const key = this._key();

		void this._run(async () => {
			await this._reports.reply(this.report(), this.writer(), text);
			// another report may be open by now, or more was typed: that text stays
			if (this._key() === key && this.draft().text.trim() === text)
				this.draft.set({ text: '' });
		});
	}

	protected setStatus(status: ReportStatus) {
		void this._run(() => this._reports.setStatus(this.report(), status));
	}

	/** The first click asks, the second one deletes. */
	protected remove() {
		if (!this.confirming()) {
			this.confirming.set(true);

			return;
		}

		void this._run(() => this._reports.remove(this.report()));
	}

	private async _run(action: () => Promise<void>) {
		if (this.busy()) return;
		const key = this._key();

		this.busy.set(true);
		this.error.set(false);

		try {
			await action();
			this.changed.emit();
		} catch {
			if (this._key() === key) this.error.set(true);
		} finally {
			this.busy.set(false);
		}
	}
}
