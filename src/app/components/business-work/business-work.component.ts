import { Component, computed, inject, input, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { categoriesOfBusiness } from '../../feature/edudb/business-people';
import { CityService } from '../../feature/edudb/city.service';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { PublicTeachersService } from '../../feature/teachers/public-teachers.service';
import { RoleService } from '../../feature/roles/role.service';
import { WorkService } from '../../feature/work/work.service';
import { AwardTagsComponent } from '../award-tags/award-tags.component';
import { CityEmptyComponent } from '../city-empty/city-empty.component';
import { JobListComponent } from '../job-list/job-list.component';
import { StudentLinkComponent } from '../student-link/student-link.component';
import { TeacherCardComponent } from '../teacher-card/teacher-card.component';

const MAX_TEACHERS = 6;

/** The people of a business page: the open jobs, the students available for work, and the teachers. */
@Component({
	selector: 'app-business-work',
	imports: [
		AwardTagsComponent,
		CityEmptyComponent,
		JobListComponent,
		RouterLink,
		StudentLinkComponent,
		TeacherCardComponent,
		TranslateDirective,
	],
	template: `
		<h2 class="page-section-title mb-4 mt-12 text-2xl font-bold" translate>Jobs</h2>
		@if (jobs.error()) {
			<p class="text-[var(--c-text-muted)]" role="alert" translate>
				Could not load the list. Try again later.
			</p>
		} @else if (!jobs.hasValue()) {
			<p class="text-[var(--c-text-muted)]" role="status" translate>Loading...</p>
		} @else if (!jobs.value().length) {
			<p class="text-[var(--c-text-muted)]" translate>No open jobs yet.</p>
		} @else {
			<app-job-list [jobs]="jobsInCity()" />
		}

		@if (companies().length) {
			<h2 class="page-section-title mb-4 mt-12 text-2xl font-bold" translate>
				Companies on EduDB
			</h2>
			<ul class="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
				@for (company of companies(); track company.uid) {
					<li class="group-card">
						<h3 class="font-bold">
							<a
								class="theme-focus text-[var(--c-text-strong)] underline-offset-4 hover:underline"
								[routerLink]="['/business', company.business]"
								[fragment]="company.slug"
								>{{ company.name }}</a
							>
						</h3>
						<p class="text-sm text-[var(--c-text-muted)]" [translate]="company.city">
							{{ company.city }}
						</p>
					</li>
				}
			</ul>
		}

		<p class="mt-4 text-[var(--c-text)]">
			<span translate>Do you run such a business?</span>
			<a
				class="text-link theme-focus ml-1"
				[routerLink]="hasCompany() ? '/owner' : '/profile'"
				translate
				>Add a job</a
			>
		</p>

		<h2 class="page-section-title mb-1 mt-12 text-2xl font-bold" translate>
			Students available for work
		</h2>
		<p class="mb-4 max-w-[65ch] text-[var(--c-text-muted)]" translate>
			Each has a skill confirmed by an app, a teacher or a business owner.
		</p>
		@if (students.error()) {
			<p class="text-[var(--c-text-muted)]" role="alert" translate>
				Could not load the list. Try again later.
			</p>
		} @else if (!students.hasValue()) {
			<p class="text-[var(--c-text-muted)]" role="status" translate>Loading...</p>
		} @else if (!students.value().length) {
			<p class="text-[var(--c-text-muted)]" translate>No students available yet.</p>
		} @else {
			<ul class="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
				@for (student of studentsInCity(); track student.uid) {
					<li class="group-card">
						<h3 class="font-bold text-[var(--c-text-strong)]">
							<app-student-link [uid]="student.uid" [name]="student.name" />
						</h3>
						<p
							class="mb-3 text-sm text-[var(--c-text-muted)]"
							[translate]="student.city"
						>
							{{ student.city }}
						</p>
						<app-award-tags [awards]="student.awards" />
					</li>
				} @empty {
					<li><app-city-empty text="No students in this city yet." /></li>
				}
			</ul>
		}

		@if (teachers().length) {
			<h2 class="page-section-title mb-1 mt-12 text-2xl font-bold" translate>Teachers</h2>
			<p class="mb-4 max-w-[65ch] text-[var(--c-text-muted)]" translate>
				They teach what the roles of this business need.
			</p>
			<ul class="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
				@for (teacher of teachers(); track teacher.slug) {
					<li class="min-w-0"><app-teacher-card [teacher]="teacher" /></li>
				}
			</ul>
		}
	`,
	host: { class: 'block' },
})
export class BusinessWorkComponent {
	private readonly _city = inject(CityService);
	private readonly _roles = inject(RoleService);
	private readonly _teachers = inject(PublicTeachersService);
	private readonly _work = inject(WorkService);

	/** The slug of the business. */
	readonly business = input.required<string>();

	private readonly _categories = computed(() => categoriesOfBusiness(this.business()));
	protected readonly hasCompany = computed(() => !!this._roles.company());

	protected readonly jobs = resource({
		params: () => this.business(),
		loader: ({ params }) => this._work.openJobs(params),
	});
	protected readonly jobsInCity = computed(() =>
		this.jobs.hasValue()
			? this.jobs.value().filter(({ city }) => this._city.matches(city))
			: [],
	);
	private readonly _companies = resource({
		params: () => this.business(),
		loader: ({ params }) => this._work.companies(params),
	});
	protected readonly companies = computed(() =>
		this._companies.hasValue()
			? this._companies.value().filter(({ city }) => this._city.matches(city))
			: [],
	);
	protected readonly students = resource({
		params: () => ({ business: this.business(), categories: this._categories() }),
		loader: ({ params }) => this._work.candidates(params.business, params.categories, false),
	});
	protected readonly studentsInCity = computed(() =>
		this.students.hasValue()
			? this.students.value().filter(({ city }) => this._city.matches(city))
			: [],
	);
	/** Those who teach the most of what the roles need. */
	protected readonly teachers = computed(() => {
		const wanted = this._categories();
		const common = (own: string[]) => own.filter((slug) => wanted.includes(slug)).length;

		return this._teachers
			.inCity()
			.filter(({ categories }) => common(categories))
			.sort((a, b) => common(b.categories) - common(a.categories))
			.slice(0, MAX_TEACHERS);
	});

	constructor() {
		void this._teachers.load();
	}
}
