import { afterNextRender, Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { StudentLinkComponent } from '../../components/student-link/student-link.component';
import { TeacherCardComponent } from '../../components/teacher-card/teacher-card.component';
import { PublicTeachersService } from '../../feature/teachers/public-teachers.service';
import { shortName } from '../../feature/work/work.models';
import { injectPageName } from '../../feature/seo/page-meta.service';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { CourseCardComponent } from '../../components/course-card/course-card.component';
import { RatingPlacesComponent } from '../../components/rating-places/rating-places.component';
import type { Academy, PlaceKind, Student } from '../../feature/edudb/edudb.models';
import { hueOf } from '../../feature/edudb/edudb.queries';
import { PublicPlacesService } from '../../feature/places/public-places.service';

/**
 * One school, university or academy with its rating: `/schools#<slug>`, `/universities#<slug>` and
 * `/academies#<slug>` (places are Firestore documents). There are no lists of their own: without a slug the
 * address leads to the rankings.
 */
@Component({
	imports: [CourseCardComponent, RatingPlacesComponent, RouterLink, StudentLinkComponent, TeacherCardComponent, TranslateDirective],
	template: `
		<div class="directory-page">
			@if (slug()) {
				@if (place(); as place) {
					<article>
						<p
							class="text-xs font-bold uppercase tracking-[0.08em] text-[var(--c-primary)]"
							[translate]="place.city"
						>
							{{ place.city }}
						</p>
						<h1
							class="text-4xl font-bold leading-[1.1] tracking-[-0.03em] text-[var(--c-text-strong)] sm:text-5xl"
							[translate]="place.name"
						>
							{{ place.name }}
						</h1>
						<app-rating-places class="mt-4" [kind]="kind" [slug]="place.slug" />
						@if (place.description) {
							<p
								class="mt-4 max-w-[65ch] text-[var(--c-text)]"
								[translate]="place.description"
							>
								{{ place.description }}
							</p>
						}

						@if (courses().length) {
							<h2
								class="page-section-title mb-4 mt-12 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
								translate
							>
								Courses
							</h2>
							<ul class="grid items-start gap-4 lg:grid-cols-2">
								@for (course of courses(); track $index) {
									<li><app-course-card [course]="course" /></li>
								}
							</ul>
						} @else if (kind === 'academies') {
							<p class="mt-6 text-[var(--c-text-muted)]" translate>No courses yet.</p>
						}

						@if (teachers().length) {
							<h2
								class="page-section-title mb-4 mt-12 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
								translate
							>
								Teachers
							</h2>
							<ul class="catalog-grid">
								@for (teacher of teachers(); track teacher.slug) {
									<li><app-teacher-card [teacher]="teacher" /></li>
								}
							</ul>
						}

						@if (places.hasStudents(kind)) {
						<h2
							class="page-section-title mb-4 mt-12 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
							translate
						>
							Rating
						</h2>
						<dl class="mb-6 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
							<div
								class="rounded-[var(--radius-card)] border border-[var(--c-border)] bg-[var(--c-bg-secondary)] px-4 py-3.5"
							>
								<dt
									class="text-xs font-bold uppercase tracking-wider text-[var(--c-text-muted)]"
									translate
								>
									Students
								</dt>
								<dd class="mt-1 font-semibold text-[var(--c-text-strong)]">
									{{ studentsLoaded() && !studentsFailed() ? students().length : '-' }}
								</dd>
							</div>
							<div
								class="rounded-[var(--radius-card)] border border-[var(--c-border)] bg-[var(--c-bg-secondary)] px-4 py-3.5"
							>
								<dt
									class="text-xs font-bold uppercase tracking-wider text-[var(--c-text-muted)]"
									translate
								>
									Total points
								</dt>
								<dd class="mt-1 font-semibold text-[var(--c-text-strong)]">
									{{ studentsLoaded() && !studentsFailed() ? total() : '-' }}
								</dd>
							</div>
						</dl>

						@if (studentsFailed()) {
							<p class="text-[var(--c-text-muted)]" role="alert" translate>
								Could not load the list. Try again later.
							</p>
						} @else if (!studentsLoaded()) {
							<p class="text-[var(--c-text-muted)]" role="status" translate>Loading...</p>
						} @else if (students().length) {
							<div
								class="overflow-x-auto rounded-[var(--radius-card)] border border-[var(--c-border)] bg-[var(--c-bg-secondary)]"
							>
								<table class="w-full border-collapse text-sm tabular-nums">
									<caption
										class="border-b border-[var(--c-border)] px-4 py-3 text-left font-semibold text-[var(--c-text-strong)]"
										translate
									>
										Students
									</caption>
									<thead>
										<tr
											class="text-xs uppercase tracking-wider text-[var(--c-text-muted)]"
										>
											<th
												scope="col"
												class="w-px px-4 py-2 text-left"
												translate
											>
												Rank
											</th>
											<th scope="col" class="px-4 py-2 text-left" translate>
												Player
											</th>
											<th scope="col" class="px-4 py-2 text-right" translate>
												Points
											</th>
										</tr>
									</thead>
									<tbody>
										@for (
											student of students();
											track student.uid;
											let i = $index
										) {
											<tr class="border-t border-[var(--c-border)]">
												<td class="px-4 py-2.5 font-extrabold">
													{{ i + 1 }}
												</td>
												<th
													scope="row"
													class="px-4 py-2.5 text-left font-semibold text-[var(--c-text-strong)]"
												>
													<span class="flex items-center gap-2.5">
														@if (photo(student)) {
															<img
																class="h-8 w-8 flex-none rounded-full"
																[src]="photo(student)"
																alt=""
																width="32"
																height="32"
																referrerpolicy="no-referrer"
															/>
														} @else {
															<span
																class="grid h-8 w-8 flex-none place-items-center rounded-full text-xs font-bold text-white"
																[style.background]="
																	'hsl(' +
																	hue(student.uid) +
																	' 55% 38%)'
																"
																aria-hidden="true"
															>
																{{
																	(student.displayName ||
																		'?')[0].toUpperCase()
																}}
															</span>
														}
														<app-student-link [uid]="student.uid" [name]="shortName(student.displayName)" />
													</span>
												</th>
												<td
													class="px-4 py-2.5 text-right font-bold text-[var(--c-text-strong)]"
												>
													{{ student.points }}
												</td>
											</tr>
										}
									</tbody>
								</table>
							</div>
						} @else {
							<p class="text-[var(--c-text-muted)]" translate>No students yet.</p>
						}
						<p class="mt-2 text-sm text-[var(--c-text-muted)]" translate>
							Points come from the apps and are added to the rating.
						</p>
						<p class="mt-2">
							<a
								class="text-link theme-focus"
								routerLink="/rankings"
								[queryParams]="{ tab: kind }"
								translate
								>See the rankings</a
							>
						</p>
						}
					</article>
				} @else if (list.failed()) {
					<p class="text-[var(--c-text-muted)]" role="alert" translate>
						Could not load the list. Try again later.
					</p>
				} @else if (list.loaded()) {
					<h1 class="text-3xl font-bold text-[var(--c-text-strong)]" translate>
						Page not found
					</h1>
					<p class="mt-3 text-[var(--c-text-muted)]">
						<a
							class="theme-focus underline"
							routerLink="/rankings"
							[queryParams]="{ tab: kind }"
							translate
							>See the rankings</a
						>
					</p>
				} @else {
					<p class="text-[var(--c-text-muted)]" role="status" translate>Loading...</p>
				}
			} @else {
				<p class="text-[var(--c-text-muted)]" role="status" translate>Loading...</p>
			}
		</div>
	`,
})
export class PlaceComponent {
	private readonly _route = inject(ActivatedRoute);
	private readonly _teachers = inject(PublicTeachersService);

	protected readonly places = inject(PublicPlacesService);
	/** From the route: each kind has its own address. */
	protected readonly kind = this._route.snapshot.data['kind'] as PlaceKind;
	protected readonly list = this.places.of(this.kind);
	protected readonly slug = toSignal(this._route.fragment, { initialValue: null });

	protected readonly students = signal<Student[]>([]);
	protected readonly studentsLoaded = signal(false);
	protected readonly studentsFailed = signal(false);
	protected readonly place = computed(() => {
		const slug = this.slug();

		return slug ? this.list.items().find((item) => item.slug === slug) : undefined;
	});
	protected readonly courses = computed(() => (this.place() as Academy | undefined)?.courses ?? []);
	protected readonly total = computed(() =>
		this.students().reduce((sum, student) => sum + (student.points || 0), 0),
	);

	/** The teachers who work here. */
	protected readonly teachers = computed(() => {
		const slug = this.place()?.slug;

		return slug ? this._teachers.teachers().filter(({ school }) => school === slug) : [];
	});
	protected readonly shortName = shortName;

	constructor() {
		injectPageName(() => this.place()?.name ?? '');
		void this._teachers.load();

		const router = inject(Router);

		void this.list.load();
		// not a redirect of the route: the prerendered page cannot see the fragment
		const ready = signal(false);

		afterNextRender(() => ready.set(true));
		effect(() => {
			if (ready() && !this.slug())
				void router.navigate(['/rankings'], { queryParams: { tab: this.kind }, replaceUrl: true });
		});

		effect((onCleanup) => {
			const place = this.place();
			let current = true;
			onCleanup(() => { current = false; });

			this.students.set([]);
			this.studentsLoaded.set(false);
			this.studentsFailed.set(false);

			if (place) {
				void this.places
					.students(this.kind, place.slug)
					.then((list) => {
						if (!current) return;
						this.students.set(list);
						this.studentsLoaded.set(true);
					})
					.catch(() => {
						if (!current) return;
						this.studentsFailed.set(true);
						this.studentsLoaded.set(true);
					});
			}
		});
	}

	protected photo(student: Student) {
		return student.photoUrl.startsWith('https://') ? student.photoUrl : '';
	}

	protected hue(value: string) {
		return hueOf(value);
	}
}
