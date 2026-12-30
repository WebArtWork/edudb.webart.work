import { afterNextRender, Component, computed, effect, inject, signal } from '@angular/core';
import { form, FormField, maxLength } from '@angular/forms/signals';
import { ActivatedRoute } from '@angular/router';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { AuthService } from '../../feature/auth/auth.service';
import { apps } from '../../feature/edudb/edudb.data';
import { getApp } from '../../feature/edudb/edudb.queries';
import {
	type AppPerson,
	PERSON_ROLE_LABELS,
	type Report,
	REPORT_KIND_LABELS,
	REPORT_KINDS,
	REPORT_TEXT_LIMIT,
	reportContext,
} from '../../feature/reports/report.models';
import { ReportsService } from '../../feature/reports/reports.service';
import { ReportThreadComponent } from '../../shared/report-thread/report-thread.component';

/**
 * A private message to the people of an app. The "Report or ask" link of an app opens it with the lesson
 * filled in: `/ask?app=maths&lang=ua&path=/theory/fractions&title=...&question=...&kind=mistake`.
 */
@Component({
	imports: [FormField, ReportThreadComponent, TranslateDirective],
	templateUrl: './ask.component.html',
})
export class AskComponent {
	private readonly _reports = inject(ReportsService);
	private readonly _auth = inject(AuthService);
	private readonly _params = inject(ActivatedRoute).snapshot.queryParamMap;

	protected readonly apps = apps;
	protected readonly kinds = REPORT_KINDS;
	protected readonly kindLabels = REPORT_KIND_LABELS;
	protected readonly roleLabels = PERSON_ROLE_LABELS;
	protected readonly limit = REPORT_TEXT_LIMIT;

	/** Filled in after the first render: the prerendered page is the same for every link. */
	private readonly _context = signal(reportContext({ get: () => null }));
	protected readonly draft = signal({ app: '', kind: 'mistake' as string, text: '' });
	protected readonly askForm = form(this.draft, (fields) =>
		maxLength(fields.text, REPORT_TEXT_LIMIT),
	);
	/** The app the link came from. The lesson belongs to it, so another choice drops the lesson. */
	private readonly _linkedApp = signal('');
	protected readonly app = computed(() => this.draft().app);
	protected readonly context = computed(() => {
		const context = this._context();

		return this.app() === this._linkedApp()
			? context
			: { ...context, path: '', title: '', question: '' };
	});

	protected readonly user = this._auth.user;
	protected readonly people = signal<AppPerson[]>([]);
	protected readonly mine = signal<Report[]>([]);
	protected readonly listFailed = signal(false);
	protected readonly busy = signal(false);
	protected readonly sent = signal(false);
	protected readonly error = signal(false);
	protected readonly signInFailed = signal(false);

	constructor() {
		afterNextRender(() => {
			const app = this._params.get('app') ?? '';
			const context = reportContext(this._params);

			void this._auth.whenReady();
			this._context.set(context);

			if (getApp(app)) {
				this._linkedApp.set(app);
				this.draft.update((draft) => ({ ...draft, app }));
			}
			this.draft.update((draft) => ({ ...draft, kind: context.kind }));
		});
		effect(() => {
			const app = this.app();

			this.people.set([]);
			if (app) void this._loadPeople(app);
		});
		effect(() => {
			const app = this.app();
			const uid = this.user()?.uid;

			this.mine.set([]);
			this.sent.set(false);
			if (app && uid) void this._loadMine(app, uid);
		});
	}

	protected async signIn() {
		this.signInFailed.set(false);

		try {
			await this._auth.signInWithGoogle();
		} catch (error) {
			// closing the sign-in window is not a failure
			const code = (error as { code?: string }).code;

			if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request')
				this.signInFailed.set(true);
		}
	}

	protected async send(event: Event) {
		event.preventDefault();
		const { app, kind } = this.draft();
		const text = this.draft().text.trim();

		if (!app || !text || text.length > this.limit || this.busy()) return;

		this.busy.set(true);
		this.sent.set(false);
		this.error.set(false);

		try {
			await this._reports.send(app, reportContext(this._asParams(kind)), text);
			// what was typed while it was sending stays
			this.draft.update((draft) => (draft.text.trim() === text ? { ...draft, text: '' } : draft));
			this.sent.set(true);
			await this.reload();
		} catch {
			this.error.set(true);
		} finally {
			this.busy.set(false);
		}
	}

	protected async reload() {
		const uid = this.user()?.uid;

		if (this.app() && uid) await this._loadMine(this.app(), uid);
	}

	/** The context with the chosen kind, through the same checks as the link. */
	private _asParams(kind: string) {
		const values: Record<string, string> = { ...this.context(), kind };

		return { get: (name: string) => values[name] ?? null };
	}

	private async _loadPeople(app: string) {
		try {
			const people = await this._reports.people(app);

			if (this.app() === app) this.people.set(people);
		} catch {
			// the names are a help, not a need: the message can be sent without them
		}
	}

	private async _loadMine(app: string, uid: string) {
		try {
			const reports = await this._reports.mine(app);

			if (this.app() !== app || this.user()?.uid !== uid) return;
			this.mine.set(reports);
			this.listFailed.set(false);
		} catch {
			if (this.app() === app) this.listFailed.set(true);
		}
	}
}
