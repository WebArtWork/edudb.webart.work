import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { form, FormField, maxLength } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../feature/auth/auth.service';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import type { Job } from '../../feature/work/work.models';
import { WorkService } from '../../feature/work/work.service';
import { CityEmptyComponent } from '../city-empty/city-empty.component';
import { JobFactsComponent } from '../job-facts/job-facts.component';

/** Open jobs, each with what the visitor can do about it. */
@Component({
	selector: 'app-job-list',
	imports: [CityEmptyComponent, FormField, JobFactsComponent, RouterLink, TranslateDirective],
	template: `
		<ul class="grid items-start gap-3 md:grid-cols-2">
			@for (job of jobs(); track job.id) {
				<li class="group-card">
					<app-job-facts [job]="job" />
					<div class="mt-4">
						@switch (stateOf(job)) {
							@case ('own') {
								<a class="text-link theme-focus" routerLink="/owner" translate
									>This is your job</a
								>
							}
							@case ('sent') {
								<p class="font-semibold text-[var(--c-text-strong)]" role="status">
									<span translate>You are in touch about this job.</span>
									<a
										class="text-link theme-focus ml-1"
										routerLink="/profile"
										translate
										>See it in your profile</a
									>
								</p>
							}
							@case ('checking') {
								<p class="text-[var(--c-text-muted)]" role="status" translate>
									Loading...
								</p>
							}
							@case ('failed') {
								<p class="text-sm text-[var(--c-text-muted)]" role="alert">
									<span translate>Something went wrong. Please try again.</span>
									<button
										type="button"
										class="text-link theme-focus ml-1 min-h-11 cursor-pointer"
										(click)="me.reload()"
										translate
									>
										Try again
									</button>
								</p>
							}
							@case ('signIn') {
								<a class="action-link theme-focus" routerLink="/sign" translate
									>Sign in to apply</a
								>
							}
							@case ('profile') {
								<p class="text-sm text-[var(--c-text-muted)]">
									<span translate
										>To apply, mark in your profile that you are available for
										work.</span
									>
									<a
										class="text-link theme-focus ml-1"
										routerLink="/profile"
										translate
										>Open the profile</a
									>
								</p>
							}
							@case ('young') {
								<p class="text-sm text-[var(--c-text-muted)]" translate>
									This job is only for people of 18 and older.
								</p>
							}
							@default {
								@if (applying() === job.id) {
									<form class="grid gap-3" (submit)="apply($event, job)">
										<label class="form-field">
											<span translate
												>My contact for them, only if you want to share
												it</span
											>
											<input
												class="theme-focus"
												autocomplete="off"
												[formField]="contactField"
											/>
										</label>
										<div class="flex flex-wrap gap-2">
											<button
												type="submit"
												class="action-link theme-focus cursor-pointer disabled:opacity-60"
												[disabled]="busy() || contactField().invalid()"
												translate
											>
												Send the application
											</button>
											<button
												type="button"
												class="group-button theme-focus"
												[disabled]="busy()"
												(click)="applying.set('')"
												translate
											>
												Cancel
											</button>
										</div>
									</form>
								} @else {
									<button
										type="button"
										class="action-link theme-focus cursor-pointer"
										(click)="applying.set(job.id)"
										translate
									>
										Apply
									</button>
								}
							}
						}
						@if (failed() === job.id) {
							<p
								class="mt-3 font-semibold text-red-600 dark:text-red-400"
								role="alert"
								translate
							>
								Something went wrong. Please try again.
							</p>
						}
					</div>
				</li>
			} @empty {
				<li><app-city-empty text="No jobs in this city yet." /></li>
			}
		</ul>
	`,
	host: { class: 'block' },
})
export class JobListComponent {
	private readonly _auth = inject(AuthService);
	private readonly _work = inject(WorkService);

	readonly jobs = input.required<Job[]>();

	private readonly _uid = computed(() => this._auth.user()?.uid);

	/** The signed-in person: whether they are available for work, and the jobs they are in touch about. */
	protected readonly me = resource({
		params: () => this._uid(),
		loader: async () => {
			const [candidate, applications] = await Promise.all([
				this._work.myCandidate(),
				this._work.myApplications(),
			]);

			return { candidate, jobIds: applications.map(({ jobId }) => jobId) };
		},
	});

	/** The id of the job in the form. */
	protected readonly applying = signal('');
	protected readonly contact = signal('');
	protected readonly contactField = form(this.contact, (field) => maxLength(field, 200));
	protected readonly busy = signal(false);
	protected readonly failed = signal('');

	constructor() {
		void this._auth.whenReady();
	}

	protected stateOf(job: Job) {
		if (!this._uid()) return 'signIn';
		if (job.ownerUid === this._uid()) return 'own';
		if (!this.me.hasValue()) return this.me.error() ? 'failed' : 'checking';

		const { candidate, jobIds } = this.me.value();

		if (jobIds.includes(job.id)) return 'sent';
		if (!candidate) return 'profile';

		return job.adult && !candidate.adult ? 'young' : 'free';
	}

	protected async apply(event: Event, job: Job) {
		event.preventDefault();

		const me = this.me.hasValue() ? this.me.value().candidate : null;

		if (!me || this.busy() || this.contactField().invalid()) return;

		this.busy.set(true);
		this.failed.set('');

		try {
			await this._work.apply(job, me, this.contact().trim());
			this.applying.set('');
		} catch {
			this.failed.set(job.id);
		} finally {
			this.busy.set(false);
			this.me.reload();
		}
	}
}
