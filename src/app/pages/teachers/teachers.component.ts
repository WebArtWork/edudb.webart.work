import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { CategorySelectComponent } from '../../components/category-select/category-select.component';
import { RatingPlacesComponent } from '../../components/rating-places/rating-places.component';
import { RatingTableComponent } from '../../components/rating-table/rating-table.component';
import { TagLinksComponent, type TagLink } from '../../components/tag-links/tag-links.component';
import { TeacherCardComponent } from '../../components/teacher-card/teacher-card.component';
import { TeacherGroupsComponent } from '../../components/teacher-groups/teacher-groups.component';
import { injectCategoryQuery } from '../../feature/edudb/category-query';
import { CityService } from '../../feature/edudb/city.service';
import { apps, categories } from '../../feature/edudb/edudb.data';
import { hueOf, initials } from '../../feature/edudb/edudb.queries';
import { topStudentsOfTeacher } from '../../feature/edudb/rating.data';
import { injectPageName } from '../../feature/seo/page-meta.service';
import { PublicPlacesService } from '../../feature/places/public-places.service';
import { PublicTeachersService } from '../../feature/teachers/public-teachers.service';

/** `/teachers` is the list, with `?category=<slug>` for one category; `/teachers#<slug>` is one teacher (teachers are Firestore documents). */
@Component({
	imports: [CategorySelectComponent, RatingPlacesComponent, RatingTableComponent, RouterLink, TagLinksComponent, TeacherCardComponent, TeacherGroupsComponent, TranslateDirective],
	template: `
		<div class="directory-page">
			@if (slug()) {
				@if (teacher(); as teacher) {
					<article>
						<div class="mb-6 flex flex-wrap items-center gap-5">
							@if (photo(); as photo) {
								<img
									class="h-22 w-22 flex-none rounded-full"
									[src]="photo"
									alt=""
									width="88"
									height="88"
									referrerpolicy="no-referrer"
								/>
							} @else {
								<span
									class="grid h-22 w-22 flex-none place-items-center rounded-full text-3xl font-bold text-white"
									[style.background]="'hsl(' + hue() + ' 55% 38%)'"
									aria-hidden="true"
								>
									{{ initial() }}
								</span>
							}
							<div>
								@if (teacher.subject) {
									<p
										class="text-xs font-bold uppercase tracking-[0.08em] text-[var(--c-primary)]"
									>
										{{ teacher.subject }}
									</p>
								}
								<h1
									class="text-4xl font-bold leading-[1.1] tracking-[-0.03em] text-[var(--c-text-strong)]"
								>
									{{ teacher.name }}
								</h1>
								<p class="text-[var(--c-text-muted)]">{{ teacher.role }}</p>
								<app-rating-places
									class="mt-3"
									kind="teachers"
									[slug]="teacher.slug"
									[categories]="teacher.categories"
								/>
							</div>
						</div>
						<div class="profile-columns">
							<div>
								@if (teacher.short) {
									<p class="max-w-[60ch] text-xl text-[var(--c-text-muted)]">
										{{ teacher.short }}
									</p>
								}
								@if (teacher.bio) {
									<p class="mt-4 max-w-[65ch] text-[var(--c-text)]">{{ teacher.bio }}</p>
								}
								<app-teacher-groups class="mt-10" [teacher]="teacher" />
								@if (topStudents().length) {
									<section class="mt-10" aria-labelledby="top-students">
										<h2
											id="top-students"
											class="page-section-title mb-3 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
											translate
										>
											Top 10 students
										</h2>
										<app-rating-table
											[rows]="topStudents()"
											caption="By points in the subjects of this teacher"
											nameLabel="Student"
										/>
									</section>
								}
							</div>
							<aside class="profile-aside">
								@if (school(); as school) {
									<section>
										<h2
											class="page-section-title mb-3 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
											translate
										>
											School
										</h2>
										<a
											class="theme-interactive theme-focus flex items-center gap-3 rounded-[var(--radius-card)] border border-[var(--c-border)] bg-[var(--c-bg-secondary)] p-4 hover:border-[var(--c-primary)]"
											routerLink="/schools"
											[fragment]="school.slug"
										>
											<span
												class="material-symbols-outlined text-[var(--c-primary)]"
												aria-hidden="true"
												>school</span
											>
											<span class="min-w-0">
												<span
													class="block font-semibold text-[var(--c-text-strong)]"
													[translate]="school.name"
													>{{ school.name }}</span
												>
												<span
													class="block text-sm text-[var(--c-text-muted)]"
													[translate]="school.city"
													>{{ school.city }}</span
												>
											</span>
										</a>
									</section>
								}
								@if (teacher.topics.length) {
									<section>
									<h2
										class="page-section-title mb-3 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
										translate
									>
										Topics
									</h2>
									<ul class="flex flex-wrap gap-2">
										@for (topic of teacher.topics; track topic) {
											<li
												class="rounded-full bg-[var(--c-bg-tertiary)] px-3 py-1 text-sm font-semibold text-[var(--c-text-strong)]"
											>
												{{ topic }}
											</li>
										}
									</ul>
									</section>
								}
								@if (categoryLinks().length) {
									<section>
									<h2
										class="page-section-title mb-3 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
										translate
									>
										Categories
									</h2>
									<app-tag-links [items]="categoryLinks()" />
									</section>
								}
								@if (appLinks().length) {
									<section>
									<h2
										class="page-section-title mb-3 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
										translate
									>
										Apps they recommend
									</h2>
									<app-tag-links [items]="appLinks()" />
									</section>
								}
							</aside>
						</div>
					</article>
				} @else if (teachers.failed()) {
					<p class="text-[var(--c-text-muted)]" role="alert" translate>
						Could not load the list. Try again later.
					</p>
				} @else if (teachers.loaded()) {
					<h1 class="text-3xl font-bold text-[var(--c-text-strong)]" translate>
						Teacher not found
					</h1>
					<p class="mt-3 text-[var(--c-text-muted)]">
						<a class="theme-focus underline" routerLink="/teachers" translate
							>See all teachers</a
						>
					</p>
				} @else {
					<p class="text-[var(--c-text-muted)]" role="status" translate>Loading...</p>
				}
			} @else {
				<h1 class="sr-only" translate>Teachers</h1>
				<div class="flex flex-wrap items-center gap-3">
					<app-category-select [value]="category()" (valueChange)="query.choose($event)" />
				</div>
				@if (list().length) {
					<ul class="mt-5 catalog-grid">
						@for (item of list(); track item.slug) {
							<li><app-teacher-card [teacher]="item" [category]="category()" /></li>
						}
					</ul>
				} @else if (teachers.teachers().length) {
					<p class="mt-8 text-[var(--c-text-muted)]" role="status" [translate]="emptyText()">
						{{ emptyText() }}
					</p>
					<button
						type="button"
						class="text-link theme-focus min-h-11 cursor-pointer"
						(click)="showAll()"
						translate
					>
						See all teachers
					</button>
				} @else if (teachers.failed()) {
					<p class="mt-8 text-[var(--c-text-muted)]" translate>
						Could not load the list. Try again later.
					</p>
				} @else if (teachers.loaded()) {
					<p class="mt-8 text-[var(--c-text-muted)]" translate>No teachers yet.</p>
				} @else {
					<p class="mt-8 text-[var(--c-text-muted)]" translate>Loading...</p>
				}
			}
		</div>
	`,
})
export class TeachersComponent {
	protected readonly teachers = inject(PublicTeachersService);
	private readonly _city = inject(CityService);
	private readonly _schools = inject(PublicPlacesService).of('schools');

	protected readonly slug = toSignal(inject(ActivatedRoute).fragment, { initialValue: null });
	protected readonly query = injectCategoryQuery();
	protected readonly category = this.query.category;
	protected readonly list = computed(() =>
		this.teachers
			.inCity()
			.filter((teacher) => !this.category() || teacher.categories.includes(this.category())),
	);
	protected readonly emptyText = computed(() => {
		if (!this.category()) return 'No teachers in this city yet.';

		return this._city.city()
			? 'No teachers in this city and category yet.'
			: 'No teachers in this category yet.';
	});

	protected readonly teacher = computed(() => {
		const slug = this.slug();

		return slug ? this.teachers.teachers().find((item) => item.slug === slug) : undefined;
	});
	protected readonly photo = computed(() => {
		const url = this.teacher()?.photoUrl ?? '';

		return url.startsWith('https://') ? url : '';
	});
	protected readonly hue = computed(() => hueOf(this.teacher()?.slug ?? ''));
	protected readonly initial = computed(() => initials(this.teacher()?.name ?? ''));
	protected readonly topStudents = computed(() =>
		topStudentsOfTeacher(this.teacher()?.slug ?? ''),
	);
	/** Missing for a teacher who does not work at a school. */
	protected readonly school = computed(() => {
		const slug = this.teacher()?.school;

		return slug ? this._schools.items().find((item) => item.slug === slug) : undefined;
	});
	protected readonly categoryLinks = computed<TagLink[]>(() =>
		categories
			.filter((category) => this.teacher()?.categories.includes(category.slug))
			.map((category) => ({ label: category.name, path: `/category/${category.slug}` })),
	);
	protected readonly appLinks = computed<TagLink[]>(() =>
		apps
			.filter((app) => this.teacher()?.apps.includes(app.slug))
			.map((app) => ({ label: app.name, path: `/apps/${app.slug}` })),
	);

	constructor() {
		injectPageName(() => this.teacher()?.name ?? '');
		void this.teachers.load();
		void this._schools.load();
	}

	protected showAll() {
		this._city.choose('');
		this.query.choose('');
	}
}
