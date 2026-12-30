import { Component, computed, inject, input, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { getBusiness, injectText } from '../../feature/edudb/businesses.queries';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { injectPageName } from '../../feature/seo/page-meta.service';
import { WorkService } from '../../feature/work/work.service';
import { JobListComponent } from '../job-list/job-list.component';

/** The page of one company, `/business/<business>#<slug>`: what it does and its open jobs. */
@Component({
	selector: 'app-company-profile',
	imports: [JobListComponent, RouterLink, TranslateDirective],
	template: `
		@if (company(); as company) {
			<article>
				<p class="eyebrow">{{ kind() }}</p>
				<h1
					class="mt-2 break-words text-4xl font-bold leading-[1.1] tracking-[-0.03em] text-[var(--c-text-strong)]"
				>
					{{ company.name }}
				</h1>
				<p class="mt-3 flex items-center gap-1 text-[var(--c-text-muted)]">
					<span class="material-symbols-outlined" aria-hidden="true">location_on</span>
					<span [translate]="company.city">{{ company.city }}</span>
				</p>
				<div class="profile-columns mt-8">
					<div>
						@if (company.about) {
							<h2 class="page-section-title mb-3 text-2xl font-bold" translate>
								About the company
							</h2>
							<p
								class="max-w-[65ch] whitespace-pre-line break-words text-[var(--c-text)]"
							>
								{{ company.about }}
							</p>
						}
						<h2 class="page-section-title mb-4 mt-10 text-2xl font-bold" translate>
							Jobs
						</h2>
						@if (jobs.error()) {
							<p class="text-[var(--c-text-muted)]" role="alert" translate>
								Could not load the list. Try again later.
							</p>
						} @else if (!jobs.hasValue()) {
							<p class="text-[var(--c-text-muted)]" role="status" translate>
								Loading...
							</p>
						} @else if (ownJobs().length) {
							<app-job-list [jobs]="ownJobs()" />
						} @else {
							<p class="text-[var(--c-text-muted)]" translate>No open jobs yet.</p>
						}
					</div>
					<aside class="profile-aside">
						<section>
							<h2 class="page-section-title mb-3 text-2xl font-bold" translate>
								Kind of business
							</h2>
							<a
								class="text-link theme-focus"
								[routerLink]="['/business', company.business]"
								>{{ kind() }}</a
							>
							<p class="mt-2 text-sm text-[var(--c-text-muted)]" translate>
								See which roles it needs and what to learn for them.
							</p>
						</section>
						@if (others().length) {
							<section>
								<h2 class="page-section-title mb-3 text-2xl font-bold" translate>
									Similar companies
								</h2>
								<ul class="grid gap-2">
									@for (item of others(); track item.uid) {
										<li>
											<a
												class="text-link theme-focus"
												[routerLink]="['/business', item.business]"
												[fragment]="item.slug"
												>{{ item.name }}</a>,
											<span [translate]="item.city">{{ item.city }}</span>
										</li>
									}
								</ul>
							</section>
						}
					</aside>
				</div>
			</article>
		} @else if (companies.error()) {
			<p class="text-[var(--c-text-muted)]" role="alert" translate>
				Could not load the page. Try again later.
			</p>
		} @else if (companies.hasValue()) {
			<h1 class="text-3xl font-bold text-[var(--c-text-strong)]" translate>
				Company not found
			</h1>
			<p class="mt-3">
				<a class="text-link theme-focus" [routerLink]="['/business', business()]">{{
					kind()
				}}</a>
			</p>
		} @else {
			<p class="text-[var(--c-text-muted)]" role="status" translate>Loading...</p>
		}
	`,
	host: { class: 'block' },
})
export class CompanyProfileComponent {
	private readonly _text = injectText();
	private readonly _work = inject(WorkService);

	/** The slug of the kind of business. */
	readonly business = input.required<string>();
	readonly slug = input.required<string>();

	protected readonly kind = computed(() => {
		const business = getBusiness(this.business());

		return business ? this._text()(business.name) : '';
	});
	protected readonly companies = resource({
		params: () => this.business(),
		loader: ({ params }) => this._work.companies(params),
	});
	private readonly _all = computed(() =>
		this.companies.hasValue() ? this.companies.value() : [],
	);
	protected readonly company = computed(() =>
		this._all().find(({ slug }) => slug === this.slug()),
	);
	protected readonly others = computed(() =>
		this._all()
			.filter(({ slug }) => slug !== this.slug())
			.slice(0, 5),
	);
	protected readonly jobs = resource({
		params: () => this.business(),
		loader: ({ params }) => this._work.openJobs(params),
	});
	protected readonly ownJobs = computed(() =>
		this.jobs.hasValue()
			? this.jobs.value().filter(({ ownerUid }) => ownerUid === this.company()?.uid)
			: [],
	);

	constructor() {
		injectPageName(() => this.company()?.name ?? '');
	}
}
