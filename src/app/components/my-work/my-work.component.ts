import { Component, computed, inject, linkedSignal, resource, signal } from '@angular/core';
import { form, FormField, maxLength, pattern, required, validate } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../feature/auth/auth.service';
import { injectBusinessOptions, injectCityOptions } from '../../feature/edudb/options';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { ADULT_AGE, ageOf } from '../../feature/profile/age';
import { ProfileService } from '../../feature/profile/profile.service';
import { AwardsService } from '../../feature/work/awards.service';
import { shortName, WORK_AGE } from '../../feature/work/work.models';
import { WorkService } from '../../feature/work/work.service';
import { ApplicationCardComponent } from '../application-card/application-card.component';
import { AwardTagsComponent } from '../award-tags/award-tags.component';
import { CheckListComponent } from '../check-list/check-list.component';
import { JobFactsComponent } from '../job-facts/job-facts.component';

/** The profile's part about work: the achievements, "available for work", applications and proposals. */
@Component({
	selector: 'app-my-work',
	imports: [
		ApplicationCardComponent,
		AwardTagsComponent,
		CheckListComponent,
		FormField,
		JobFactsComponent,
		RouterLink,
		TranslateDirective,
	],
	template: `
		<h2 class="page-section-title mb-3 text-2xl font-bold" translate>Your achievements</h2>
		@if (awards.hasValue() && awards.value().length) {
			<app-award-tags [awards]="awards.value()" />
		} @else if (awards.error()) {
			<p class="text-[var(--c-text-muted)]" role="alert" translate>
				Could not load the list. Try again later.
			</p>
		} @else {
			<p class="max-w-[65ch] text-[var(--c-text-muted)]" translate>
				No achievements yet. Apps, teachers of your group classes and business owners you
				worked for can give them.
			</p>
		}

		<h2 class="page-section-title mb-3 mt-12 text-2xl font-bold" translate>Work</h2>
		@if (tooYoung()) {
			<p class="text-[var(--c-text-muted)]" translate>
				You can look for work here from the age of 16.
			</p>
		} @else if (candidate.error()) {
			<p class="text-[var(--c-text-muted)]" role="alert" translate>
				Could not load the list. Try again later.
			</p>
		} @else if (candidate.isLoading() || age() === null) {
			<p class="text-[var(--c-text-muted)]" translate>Loading...</p>
		} @else {
			<form class="group-card max-w-3xl" (submit)="save($event)">
				<!-- closed while it saves: the saved answers replace what is in the form -->
				<fieldset class="grid min-w-0 gap-4" [disabled]="busy()">
					<label
						class="flex min-h-11 items-center gap-2 font-semibold text-[var(--c-text-strong)]"
					>
						<input type="checkbox" [formField]="workForm.available" />
						<span translate>I am available for work</span>
					</label>
					@if (model().available) {
						<label class="form-field">
							<span translate>The name owners see</span>
							<input
								class="theme-focus"
								autocomplete="off"
								[formField]="workForm.name"
							/>
							<span class="text-xs font-normal text-[var(--c-text-muted)]" translate>
								Your first name and the first letter of your surname.
							</span>
						</label>
						<label class="form-field">
							<span translate>City</span>
							<select class="theme-focus" [formField]="workForm.city">
								<option value="" translate>Choose</option>
								@for (option of cityOptions(); track option.value) {
									<option [value]="option.value">{{ option.label }}</option>
								}
							</select>
						</label>
						<fieldset>
							<legend
								class="mb-2 text-sm font-semibold text-[var(--c-text-strong)]"
								translate
							>
								Where do you want to work?
							</legend>
							<app-check-list
								[options]="businessOptions()"
								[formField]="workForm.businesses"
							/>
						</fieldset>
						<label class="form-field">
							<span translate>About you, for the owners</span>
							<textarea
								class="theme-focus"
								rows="4"
								[formField]="workForm.about"
							></textarea>
							<span class="text-xs font-normal text-[var(--c-text-muted)]" translate>
								What you can do and when you can work. Do not write contacts here.
							</span>
						</label>
						<p
							class="text-sm text-[var(--c-text-muted)]"
							[translate]="adult() ? adultNote : minorNote"
						>
							{{ adult() ? adultNote : minorNote }}
						</p>
					}
					<div class="flex flex-wrap items-center gap-3">
						<button
							type="submit"
							class="action-link theme-focus cursor-pointer disabled:cursor-default disabled:opacity-60"
							[disabled]="workForm().invalid() || busy()"
							translate
						>
							Save
						</button>
						<span role="status">
							@if (saved()) {
								<span
									class="text-sm font-semibold text-[var(--c-text-muted)]"
									translate
									>Saved</span
								>
							}
						</span>
					</div>
					@if (error()) {
						<p
							class="font-semibold text-red-600 dark:text-red-400"
							role="alert"
							translate
						>
							Something went wrong. Please try again.
						</p>
					}
				</fieldset>
			</form>
		}

		@if (applications.hasValue() && applications.value().length) {
			<h3 class="mb-3 mt-8 text-lg font-bold text-[var(--c-text-strong)]" translate>
				Applications and proposals
			</h3>
			<ul class="grid max-w-3xl gap-3">
				@for (item of applications.value(); track item.jobId) {
					<li>
						<app-application-card
							[application]="item"
							side="student"
							(changed)="applications.reload()"
						>
							@if (item.job; as job) {
								<app-job-facts [job]="job" />
								<a
									class="text-link theme-focus mt-2 inline-block"
									[routerLink]="['/business', job.business]"
									translate
									>Open the business page</a
								>
							} @else {
								<p class="text-[var(--c-text-muted)]" translate>
									This job was deleted.
								</p>
							}
						</app-application-card>
					</li>
				}
			</ul>
		} @else if (applications.error()) {
			<p class="mt-8 text-[var(--c-text-muted)]" role="alert" translate>
				Could not load the list. Try again later.
			</p>
		}
	`,
	host: { class: 'block', '(input)': 'saved.set(false)' },
})
export class MyWorkComponent {
	private readonly _auth = inject(AuthService);
	private readonly _awards = inject(AwardsService);
	private readonly _profiles = inject(ProfileService);
	private readonly _work = inject(WorkService);

	protected readonly adultNote =
		'Everybody sees this name, the city, your text and your achievements. Your contacts stay private until you share them.';
	protected readonly minorNote =
		'Only approved business owners see this name, the city, your text and your work achievements. Your contacts stay private until you share them.';
	protected readonly cityOptions = injectCityOptions();
	protected readonly businessOptions = injectBusinessOptions();

	private readonly _uid = computed(() => this._auth.user()?.uid);
	protected readonly awards = resource({
		params: () => this._uid(),
		loader: ({ params }) => this._awards.of([params]),
	});
	protected readonly candidate = resource({
		params: () => this._uid(),
		loader: () => this._work.myCandidate(),
	});
	protected readonly applications = resource({
		params: () => this._uid(),
		loader: () => this._work.myApplications(),
	});

	protected readonly age = computed(() => ageOf(this._profiles.profile()?.birthDate ?? ''));
	protected readonly tooYoung = computed(() => {
		const age = this.age();

		return age !== null && age < WORK_AGE;
	});
	protected readonly adult = computed(() => (this.age() ?? 0) >= ADULT_AGE);

	protected readonly busy = signal(false);
	protected readonly saved = signal(false);
	protected readonly error = signal(false);
	protected readonly model = linkedSignal(() => {
		const saved = this.candidate.hasValue() ? this.candidate.value() : null;

		return {
			available: !!saved,
			name: saved?.name ?? shortName(this._profiles.profile()?.fullName ?? ''),
			city: saved?.city ?? '',
			businesses: saved?.businesses ?? [],
			about: saved?.about ?? '',
		};
	});
	/** The rules of the database check the same, and the age. */
	protected readonly workForm = form(this.model, (fields) => {
		const available = { when: () => this.model().available };

		required(fields.name, available);
		pattern(fields.name, /\S/, available);
		maxLength(fields.name, 60);
		required(fields.city, available);
		maxLength(fields.about, 1000);
		validate(fields.businesses, ({ value }) =>
			!this.model().available || value().length ? undefined : { kind: 'businesses' },
		);
	});

	protected async save(event: Event) {
		event.preventDefault();

		if (this.workForm().invalid() || this.busy()) return;

		const { available, name, city, businesses, about } = this.model();

		this.busy.set(true);
		this.saved.set(false);
		this.error.set(false);

		try {
			const uid = this._uid();
			const draft = { name: name.trim(), city, businesses, about: about.trim() };
			const adult = this.adult();

			if (available) await this._work.saveCandidate(draft, adult);
			else await this._work.removeCandidate();

			// a later change of the profile fills the form from here
			if (uid && uid === this._uid())
				this.candidate.set(available ? { ...draft, adult, uid } : null);
			this.saved.set(true);
		} catch {
			this.error.set(true);
		} finally {
			this.busy.set(false);
		}
	}
}
