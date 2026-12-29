import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { CityEmptyComponent } from '../../components/city-empty/city-empty.component';
import { RatingPlacesComponent } from '../../components/rating-places/rating-places.component';
import { TagLinksComponent, type TagLink } from '../../components/tag-links/tag-links.component';
import { TeacherCardComponent } from '../../components/teacher-card/teacher-card.component';
import { TeacherGroupsComponent } from '../../components/teacher-groups/teacher-groups.component';
import { apps, categories } from '../../feature/edudb/edudb.data';
import { hueOf, initials } from '../../feature/edudb/edudb.queries';
import { PublicTeachersService } from '../../feature/teachers/public-teachers.service';

/** `/teachers` is the list; `/teachers#<slug>` is one teacher (teachers are Firestore documents). */
@Component({
	imports: [CityEmptyComponent, RatingPlacesComponent, RouterLink, TagLinksComponent, TeacherCardComponent, TeacherGroupsComponent, TranslateDirective],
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
								<app-rating-places class="mt-3" kind="teachers" [slug]="teacher.slug" />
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
							</div>
							<aside class="profile-aside">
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
				@if (teachers.inCity().length) {
					<ul class="mt-8 catalog-grid">
						@for (item of teachers.inCity(); track item.slug) {
							<li><app-teacher-card [teacher]="item" /></li>
						}
					</ul>
				} @else if (teachers.teachers().length) {
					<app-city-empty class="mt-8" text="No teachers in this city yet." />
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
	protected readonly slug = toSignal(inject(ActivatedRoute).fragment, { initialValue: null });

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
		void this.teachers.load();
	}
}
