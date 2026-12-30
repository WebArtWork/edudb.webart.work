import { Component, computed, inject, input, output, signal } from '@angular/core';
import { form, FormField, maxLength, required } from '@angular/forms/signals';
import { TranslateService } from '@wawjs/ngx-translate';
import { businessRoles } from '../../feature/edudb/business-roles.data';
import type { BusinessSlug } from '../../feature/edudb/businesses.data';
import { injectText } from '../../feature/edudb/businesses.queries';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import type { Application, Candidate, Job } from '../../feature/work/work.models';
import { WorkService } from '../../feature/work/work.service';

/** Owner: offers one of their open jobs to a student. */
@Component({
	selector: 'app-proposal-form',
	imports: [FormField, TranslateDirective],
	template: `
		@if (open()) {
			<form class="grid gap-3" (submit)="send($event)">
				<label class="form-field">
					<span translate>Job</span>
					<select class="theme-focus" [formField]="proposalForm.jobId">
						@for (job of left(); track job.id) {
							<option [value]="job.id">
								{{ label(job) }}
							</option>
						}
					</select>
				</label>
				<label class="form-field">
					<span translate>My contact for them, only if you want to share it</span>
					<input
						class="theme-focus"
						autocomplete="off"
						[formField]="proposalForm.contact"
					/>
				</label>
				<div class="flex flex-wrap gap-2">
					<button
						type="submit"
						class="action-link theme-focus cursor-pointer disabled:opacity-60"
						[disabled]="busy() || proposalForm().invalid()"
						translate
					>
						Send the proposal
					</button>
					<button
						type="button"
						class="group-button theme-focus"
						[disabled]="busy()"
						(click)="open.set(false)"
						translate
					>
						Cancel
					</button>
				</div>
			</form>
		} @else if (left().length) {
			<button
				type="button"
				class="action-link theme-focus cursor-pointer"
				(click)="start()"
				translate
			>
				Send a proposal
			</button>
		} @else {
			<p class="text-sm text-[var(--c-text-muted)]" translate>
				No open job left to offer. The answers are on the Jobs page.
			</p>
		}
		@if (failed()) {
			<p class="mt-3 font-semibold text-red-600 dark:text-red-400" role="alert" translate>
				Something went wrong. Please try again.
			</p>
		}
	`,
	host: { class: 'block' },
})
export class ProposalFormComponent {
	private readonly _text = injectText();
	private readonly _translate = inject(TranslateService);
	private readonly _work = inject(WorkService);

	readonly student = input.required<Candidate>();
	/** The open jobs of the owner, and everyone they are in touch with. */
	readonly jobs = input.required<Job[]>();
	readonly applications = input.required<Application[]>();
	readonly sent = output<void>();

	protected readonly open = signal(false);
	protected readonly model = signal({ jobId: '', contact: '' });
	protected readonly proposalForm = form(this.model, (fields) => {
		required(fields.jobId);
		maxLength(fields.contact, 200);
	});
	protected readonly busy = signal(false);
	protected readonly failed = signal(false);
	/** The jobs this student can take and is not connected to yet. */
	protected readonly left = computed(() => {
		const { uid, adult } = this.student();

		return this.jobs().filter(
			(job) =>
				(adult || !job.adult) &&
				!this.applications().some((item) => item.uid === uid && item.jobId === job.id),
		);
	});

	protected label({ business, role, city }: Job): string {
		const found = businessRoles[business as BusinessSlug]?.roles.find(
			({ name }) => name.en === role,
		);

		return `${found ? this._text()(found.name) : role}, ${this._translate.translate(city)()}`;
	}

	protected start() {
		this.model.update((model) => ({ ...model, jobId: this.left()[0].id }));
		this.failed.set(false);
		this.open.set(true);
	}

	protected async send(event: Event) {
		event.preventDefault();

		const { jobId, contact } = this.model();
		const job = this.left().find(({ id }) => id === jobId);

		if (!job || this.busy() || this.proposalForm().invalid()) return;

		this.busy.set(true);
		this.failed.set(false);

		try {
			await this._work.propose(job, this.student(), contact.trim());
			this.open.set(false);
		} catch {
			this.failed.set(true);
		} finally {
			this.busy.set(false);
			this.sent.emit();
		}
	}
}
