import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { form, FormField, maxLength, required } from '@angular/forms/signals';
import { businessRoles } from '../../feature/edudb/business-roles.data';
import type { BusinessSlug } from '../../feature/edudb/businesses.data';
import { injectText } from '../../feature/edudb/businesses.queries';
import { injectCityOptions } from '../../feature/edudb/options';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { AwardsService } from '../../feature/work/awards.service';
import type { Application, Company, Job, JobDraft } from '../../feature/work/work.models';
import { WorkService } from '../../feature/work/work.service';
import { ApplicationCardComponent } from '../application-card/application-card.component';
import { AwardTagsComponent } from '../award-tags/award-tags.component';
import { JobFactsComponent } from '../job-facts/job-facts.component';
import { StudentLinkComponent } from '../student-link/student-link.component';

/** The jobs of a company. The owner adds them and answers students; an admin can correct or delete a job. */
@Component({
	selector: 'app-company-jobs',
	imports: [
		ApplicationCardComponent,
		AwardTagsComponent,
		FormField,
		JobFactsComponent,
		StudentLinkComponent,
		TranslateDirective,
	],
	template: `
		<h2 class="page-section-title mb-3 text-2xl font-bold" translate>Jobs</h2>
		@if (jobs.error() || applications.error()) {
			<p class="text-[var(--c-text-muted)]" role="alert" translate>
				Could not load the list. Try again later.
			</p>
		} @else {
			<ul class="grid gap-3">
				@for (job of list(); track job.id) {
					<li class="group-card">
						<app-job-facts [job]="job" />
						@if (!job.open) {
							<p class="mt-3 text-sm text-[var(--c-text-muted)]" translate>
								This job is closed: nobody sees it on the business page.
							</p>
						}
						<div class="mt-4 flex flex-wrap gap-2">
							<button
								type="button"
								class="group-button theme-focus"
								[disabled]="busy()"
								(click)="edit(job)"
								translate
							>
								Edit
							</button>
							<button
								type="button"
								class="group-button theme-focus"
								[disabled]="busy()"
								(click)="
									confirming() === job.id ? remove(job) : confirming.set(job.id)
								"
								[translate]="confirming() === job.id ? 'Confirm delete' : 'Delete'"
							>
								{{ confirming() === job.id ? 'Confirm delete' : 'Delete' }}
							</button>
						</div>
						@if (applicationsOf(job.id); as people) {
							@if (people.length) {
								<h4
									class="mb-2 mt-6 font-bold text-[var(--c-text-strong)]"
									translate
								>
									Applications and proposals
								</h4>
								<ul class="grid gap-3">
									@for (item of people; track item.uid) {
										<li>
											<app-application-card
												[application]="item"
												side="owner"
												[business]="job.business"
												[awards]="awardsOf(item.uid)"
												(changed)="reload()"
											>
												<p
													class="mb-2 text-lg font-bold text-[var(--c-text-strong)]"
												>
													<app-student-link
														[uid]="item.uid"
														[name]="item.name"
													/>
												</p>
												<app-award-tags [awards]="awardsOf(item.uid)" />
											</app-application-card>
										</li>
									}
								</ul>
							}
						}
					</li>
				} @empty {
					<li class="text-[var(--c-text-muted)]">
						@if (jobs.isLoading()) {
							<span translate>Loading...</span>
						} @else {
							<span translate>No jobs yet.</span>
						}
					</li>
				}
			</ul>
		}
		@if (error()) {
			<p class="mt-3 font-semibold text-red-600 dark:text-red-400" role="alert" translate>
				Something went wrong. Please try again.
			</p>
		}

		@if (editorOpen()) {
			<form class="group-card mt-6 grid gap-4 sm:grid-cols-2" (submit)="save($event)">
				<h3
					class="text-lg font-bold text-[var(--c-text-strong)] sm:col-span-2"
					[translate]="editing() ? 'Edit the job' : 'New job'"
				>
					{{ editing() ? 'Edit the job' : 'New job' }}
				</h3>
				<label class="form-field">
					<span translate>Who do you need?</span>
					<select class="theme-focus" [formField]="jobForm.role">
						<option value="" translate>Choose</option>
						@for (option of roleOptions(); track option.value) {
							<option [value]="option.value">{{ option.label }}</option>
						}
					</select>
				</label>
				<label class="form-field">
					<span translate>City</span>
					<select class="theme-focus" [formField]="jobForm.city">
						<option value="" translate>Choose</option>
						@for (option of cityOptions(); track option.value) {
							<option [value]="option.value">{{ option.label }}</option>
						}
					</select>
				</label>
				<label class="form-field">
					<span translate>Pay</span>
					<input class="theme-focus" autocomplete="off" [formField]="jobForm.pay" />
				</label>
				<label class="form-field">
					<span translate>Days and hours</span>
					<input class="theme-focus" autocomplete="off" [formField]="jobForm.hours" />
				</label>
				<label class="form-field sm:col-span-2">
					<span translate>What the person will do</span>
					<textarea
						class="theme-focus"
						rows="4"
						[formField]="jobForm.description"
					></textarea>
				</label>
				<label class="flex min-h-11 items-center gap-2 text-[var(--c-text)] sm:col-span-2">
					<input type="checkbox" [formField]="jobForm.adult" />
					<span translate
						>Only 18+: night, hazardous or other work not allowed for younger
						people</span
					>
				</label>
				<label class="flex min-h-11 items-center gap-2 text-[var(--c-text)] sm:col-span-2">
					<input type="checkbox" [formField]="jobForm.open" />
					<span translate>Show the job on the business page</span>
				</label>
				<div class="flex flex-wrap gap-2 sm:col-span-2">
					<button
						type="submit"
						class="action-link theme-focus cursor-pointer disabled:cursor-default disabled:opacity-60"
						[disabled]="jobForm().invalid() || busy()"
						translate
					>
						Save
					</button>
					<button
						type="button"
						class="group-button theme-focus"
						[disabled]="busy()"
						(click)="editorOpen.set(false)"
						translate
					>
						Cancel
					</button>
				</div>
			</form>
		} @else if (own()) {
			<button
				type="button"
				class="action-link theme-focus mt-6 cursor-pointer disabled:opacity-60"
				[disabled]="busy()"
				(click)="add()"
				translate
			>
				Add a job
			</button>
		}
	`,
	host: { class: 'block' },
})
export class CompanyJobsComponent {
	private readonly _awards = inject(AwardsService);
	private readonly _text = injectText();
	private readonly _work = inject(WorkService);

	readonly company = input.required<Company>();
	/** The owner looks at their own jobs, not an admin. Only then the students are shown. */
	readonly own = input(false);

	protected readonly cityOptions = injectCityOptions();
	protected readonly roleOptions = computed(() =>
		(businessRoles[this.company().business as BusinessSlug]?.roles ?? [])
			// the owner does not look for an owner
			.filter(({ name }) => name.en !== 'Owner')
			.map(({ name }) => ({ value: name.en, label: this._text()(name) })),
	);
	protected readonly jobs = resource({
		params: () => this.company().uid,
		loader: ({ params }) => this._work.jobsOf(params),
	});
	protected readonly list = computed(() => (this.jobs.hasValue() ? this.jobs.value() : []));
	protected readonly applications = resource({
		params: () => (this.own() ? this.company().uid : undefined),
		loader: async ({ params }) => {
			const items = await this._work.applicationsTo(params);
			// the owner's own ones stay visible to them, also when the student is no longer available for work
			const [given, all] = await Promise.all([
				this._awards.givenBy(params),
				this._awards.of([...new Set(items.map(({ uid }) => uid))]),
			]);

			return {
				items,
				awards: [...given, ...all.filter(({ id }) => given.every((own) => own.id !== id))],
			};
		},
	});

	protected readonly editorOpen = signal(false);
	/** The id of the job in the form, or empty for a new one. */
	protected readonly editing = signal('');
	protected readonly confirming = signal('');
	protected readonly busy = signal(false);
	protected readonly error = signal(false);
	private readonly _model = signal<JobDraft>(this._empty(''));
	/** The rules of the database check the same. */
	protected readonly jobForm = form(this._model, (fields) => {
		required(fields.role);
		required(fields.city);
		maxLength(fields.pay, 120);
		maxLength(fields.hours, 120);
		maxLength(fields.description, 2000);
	});

	protected applicationsOf(jobId: string): Application[] {
		return this.applications.hasValue()
			? this.applications.value().items.filter((item) => item.jobId === jobId)
			: [];
	}

	protected awardsOf(uid: string) {
		return this.applications.hasValue()
			? this.applications.value().awards.filter((award) => award.uid === uid)
			: [];
	}

	protected add() {
		this._open('', this._empty(this.company().city));
	}

	protected edit({ id, role, city, description, pay, hours, adult, open }: Job) {
		this._open(id, { role, city, description, pay, hours, adult, open });
	}

	protected save(event: Event) {
		event.preventDefault();

		if (this.jobForm().invalid() || this.busy()) return;

		const { description, pay, hours, ...rest } = this._model();
		const draft = {
			...rest,
			description: description.trim(),
			pay: pay.trim(),
			hours: hours.trim(),
		};

		void this._run(async () => {
			await this._work.saveJob(this.company(), draft, this.editing() || undefined);
			this.editorOpen.set(false);
		});
	}

	protected remove(job: Job) {
		return this._run(async () => {
			await this._work.removeJob(job);
			this.confirming.set('');
			if (this.editing() === job.id) this.editorOpen.set(false);
		});
	}

	protected reload() {
		this.jobs.reload();
		this.applications.reload();
	}

	private _empty(city: string): JobDraft {
		return { role: '', city, description: '', pay: '', hours: '', adult: false, open: true };
	}

	private _open(id: string, draft: JobDraft) {
		this.editing.set(id);
		this._model.set(draft);
		this.jobForm().reset();
		this.error.set(false);
		this.editorOpen.set(true);
	}

	private async _run(action: () => Promise<void>) {
		this.busy.set(true);
		this.error.set(false);

		try {
			await action();
		} catch {
			this.error.set(true);
		} finally {
			this.busy.set(false);
			this.reload();
		}
	}
}
