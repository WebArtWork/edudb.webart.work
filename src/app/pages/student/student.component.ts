import {
	afterNextRender,
	Component,
	computed,
	effect,
	inject,
	resource,
	signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProposalFormComponent } from '../../components/proposal-form/proposal-form.component';
import { RatingPlacesComponent } from '../../components/rating-places/rating-places.component';
import { ScrollTableComponent } from '../../components/scroll-table/scroll-table.component';
import { AuthService } from '../../feature/auth/auth.service';
import { getBusiness, injectText } from '../../feature/edudb/businesses.queries';
import { ALL_CITIES } from '../../feature/edudb/city.service';
import { getCategory, hueOf, initials } from '../../feature/edudb/edudb.queries';
import { studentResults } from '../../feature/edudb/rating.data';
import { injectPageName } from '../../feature/seo/page-meta.service';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { RoleService } from '../../feature/roles/role.service';
import { StudentsService, type GivenAward } from '../../feature/students/students.service';
import { awardKinds, type AwardKind } from '../../feature/work/work.models';
import { WorkService } from '../../feature/work/work.service';

/** `/students#<uid>`: the public page of a student, for the owners of businesses first of all. */
@Component({
	imports: [
		ProposalFormComponent,
		RatingPlacesComponent,
		RouterLink,
		ScrollTableComponent,
		TranslateDirective,
	],
	template: `
		<div class="directory-page">
			@if (student.hasValue() && student.value(); as student) {
				<article>
					<header class="mb-8 flex flex-wrap items-center gap-5">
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
								>{{ initial() }}</span
							>
						}
						<div class="min-w-0">
							<p class="eyebrow" translate>Student</p>
							<h1
								class="break-words text-4xl font-bold leading-[1.1] tracking-[-0.03em] text-[var(--c-text-strong)]"
							>
								{{ student.name || '-' }}
							</h1>
							@if (student.city) {
								<p class="text-[var(--c-text-muted)]" [translate]="student.city">
									{{ student.city }}
								</p>
							}
							@if (student.candidate) {
								<p class="mt-2">
									<span class="stat-chip items-center font-semibold">
										<span
											class="material-symbols-outlined text-base text-[var(--c-primary)]"
											aria-hidden="true"
											>check_circle</span
										>
										<span translate>Available for work</span>
									</span>
								</p>
							}
							<app-rating-places class="mt-3" kind="students" [slug]="student.uid" />
						</div>
					</header>

					<div class="profile-columns">
						<div>
							@if (student.candidate?.about; as about) {
								<p
									class="mb-10 max-w-[65ch] whitespace-pre-line break-words text-lg text-[var(--c-text)]"
								>
									{{ about }}
								</p>
							}
							<section aria-labelledby="student-awards">
								<h2
									id="student-awards"
									class="page-section-title mb-4 text-2xl font-bold"
									translate
								>
									Achievements
								</h2>
								@for (group of awardGroups(); track group.kind) {
									<h3
										class="mb-2 mt-5 flex items-center gap-2 font-bold text-[var(--c-text-strong)]"
									>
										<span
											class="material-symbols-outlined text-[var(--c-primary)]"
											aria-hidden="true"
											>{{ group.icon }}</span
										>
										<span [translate]="group.label">{{ group.label }}</span>
									</h3>
									<ul class="grid gap-3 sm:grid-cols-2">
										@for (award of group.awards; track award.id) {
											<li class="group-card">
												<a
													class="theme-focus font-bold text-[var(--c-text-strong)] underline-offset-4 hover:underline"
													[routerLink]="award.path"
													[translate]="award.name"
													>{{ award.name }}</a
												>
												@if (award.giver; as giver) {
													<p
														class="mt-1 text-sm text-[var(--c-text-muted)]"
													>
														<span translate>Confirmed by</span>:
														<a
															class="theme-focus underline"
															[routerLink]="giver.path"
															[fragment]="giver.fragment"
															>{{ giver.name }}</a
														>
													</p>
												}
											</li>
										}
									</ul>
								} @empty {
									<p class="text-[var(--c-text-muted)]" translate>
										No achievements yet.
									</p>
								}
							</section>

							<section class="mt-12" aria-labelledby="student-results">
								<h2
									id="student-results"
									class="page-section-title mb-4 text-2xl font-bold"
									translate
								>
									Rating by category
								</h2>
								@if (results().length) {
									<app-scroll-table>
										<table
											class="rank-table w-full border-collapse text-sm tabular-nums"
										>
											<caption
												class="border-b border-[var(--c-border)] px-4 py-3 text-left font-semibold text-[var(--c-text-strong)]"
												translate
											>
												Places by the points in the apps
											</caption>
											<thead>
												<tr class="uppercase text-[var(--c-text-muted)]">
													<th
														scope="col"
														class="px-4 py-2 text-left"
														translate
													>
														Category
													</th>
													<th
														scope="col"
														class="px-4 py-2 text-right"
														translate
													>
														Ukraine
													</th>
													<th
														scope="col"
														class="px-4 py-2 text-right"
														[translate]="student.city"
													>
														{{ student.city }}
													</th>
													<th
														scope="col"
														class="table-score px-4 py-2 text-right"
														translate
													>
														Points
													</th>
												</tr>
											</thead>
											<tbody>
												@for (row of results(); track row.category) {
													<tr class="border-t border-[var(--c-border)]">
														<th
															scope="row"
															class="px-4 py-2.5 text-left font-semibold"
														>
															<a
																class="theme-focus text-[var(--c-text-strong)] underline-offset-4 hover:underline"
																[routerLink]="[
																	'/category',
																	row.category,
																]"
																[translate]="row.name"
																>{{ row.name }}</a
															>
														</th>
														@if (row.place; as place) {
															<td class="px-4 py-2.5 text-right">
																<a
																	class="theme-focus font-bold underline-offset-4 hover:underline"
																	routerLink="/rankings"
																	[queryParams]="{
																		tab: 'students',
																		category: row.category,
																		city: allCities,
																	}"
																	>#{{ place.country }}</a
																>
															</td>
															<td class="px-4 py-2.5 text-right">
																<a
																	class="theme-focus font-bold underline-offset-4 hover:underline"
																	routerLink="/rankings"
																	[queryParams]="{
																		tab: 'students',
																		category: row.category,
																		city: place.cityName,
																	}"
																	>#{{ place.city }}</a
																>
															</td>
														} @else {
															<td class="px-4 py-2.5 text-right">
																-
															</td>
															<td class="px-4 py-2.5 text-right">
																-
															</td>
														}
														<td
															class="table-score px-4 py-2.5 text-right font-bold text-[var(--c-text-strong)]"
														>
															{{ row.points }}
														</td>
													</tr>
												}
											</tbody>
										</table>
									</app-scroll-table>
								} @else {
									<p class="text-[var(--c-text-muted)]" translate>
										No points from the apps yet.
									</p>
								}
							</section>
						</div>

						<aside class="profile-aside">
							@if (own()) {
								<section>
									<p class="mb-3 text-[var(--c-text)]" translate>
										This is your page, as other people see it.
									</p>
									<a class="text-link theme-focus" routerLink="/profile" translate
										>Edit in your profile</a
									>
								</section>
							} @else if (student.candidate; as candidate) {
								<section>
									<h2
										class="page-section-title mb-3 text-2xl font-bold"
										translate
									>
										Offer a job
									</h2>
									@if (roles.company()) {
										@if (mine.hasValue()) {
											<app-proposal-form
												[student]="candidate"
												[jobs]="mine.value().jobs"
												[applications]="mine.value().applications"
												(sent)="mine.reload()"
											/>
										} @else if (mine.error()) {
											<p
												class="text-[var(--c-text-muted)]"
												role="alert"
												translate
											>
												Could not load the list. Try again later.
											</p>
										} @else {
											<p class="text-[var(--c-text-muted)]" translate>
												Loading...
											</p>
										}
										<a
											class="text-link theme-focus mt-3 inline-block"
											routerLink="/owner"
											translate
											>Your jobs</a
										>
									} @else {
										<p class="mb-3 text-[var(--c-text)]" translate>
											Business owners can send this student a proposal.
										</p>
										<a
											class="text-link theme-focus"
											routerLink="/profile"
											translate
											>Become a business owner</a
										>
									}
								</section>
								<section>
									<h2
										class="page-section-title mb-3 text-2xl font-bold"
										translate
									>
										Wants to work in
									</h2>
									<ul class="flex flex-wrap gap-2">
										@for (item of businesses(); track item.slug) {
											<li>
												<a
													class="stat-chip theme-interactive theme-focus font-semibold"
													[routerLink]="['/business', item.slug]"
													>{{ text()(item.name) }}</a
												>
											</li>
										}
									</ul>
								</section>
							}
							@if (student.place; as place) {
								<section>
									<h2
										class="page-section-title mb-3 text-2xl font-bold"
										translate
									>
										Studies at
									</h2>
									@if (place.slug) {
										<a
											class="theme-focus font-semibold underline"
											[routerLink]="'/' + place.kind"
											[fragment]="place.slug"
											[translate]="place.name"
											>{{ place.name }}</a
										>
									} @else {
										<span [translate]="place.name">{{ place.name }}</span>
									}
								</section>
							}
							<section>
								<a
									class="text-link theme-focus"
									routerLink="/rankings"
									[queryParams]="{ tab: 'students' }"
									translate
									>All students in the rankings</a
								>
							</section>
						</aside>
					</div>
				</article>
			} @else if (student.error()) {
				<p class="text-[var(--c-text-muted)]" role="alert" translate>
					Could not load the page. Try again later.
				</p>
			} @else if (student.status() === 'resolved') {
				<h1 class="text-3xl font-bold text-[var(--c-text-strong)]" translate>
					No public page
				</h1>
				<p class="mt-3 max-w-[60ch] text-[var(--c-text-muted)]" translate>
					A student gets one after they choose a school or mark in the profile that they
					are available for work. People of 16 and 17 who look for work are shown to
					business owners only.
				</p>
				<p class="mt-3">
					<a
						class="theme-focus underline"
						routerLink="/rankings"
						[queryParams]="{ tab: 'students' }"
						translate
						>All students in the rankings</a
					>
				</p>
			} @else {
				<p class="text-[var(--c-text-muted)]" role="status" translate>Loading...</p>
			}
		</div>
	`,
})
export class StudentComponent {
	private readonly _auth = inject(AuthService);
	private readonly _students = inject(StudentsService);
	private readonly _work = inject(WorkService);

	protected readonly roles = inject(RoleService);
	protected readonly text = injectText();
	protected readonly allCities = ALL_CITIES;

	private readonly _uid = toSignal(inject(ActivatedRoute).fragment, { initialValue: null });
	private readonly _ready = signal(false);
	protected readonly student = resource({
		// the prerendered page cannot see the fragment; the visitor decides what the rules show
		params: () =>
			this._ready() && this._uid()
				? { uid: this._uid()!, visitor: this._auth.user()?.uid }
				: undefined,
		loader: ({ params }) => this._students.load(params.uid),
	});
	private readonly _value = computed(() =>
		this.student.hasValue() ? this.student.value() : null,
	);
	protected readonly own = computed(() => {
		const uid = this._value()?.uid;

		return !!uid && uid === this._auth.user()?.uid;
	});
	/** Owner: their open jobs and who they are in touch with. */
	protected readonly mine = resource({
		params: () => this.roles.company()?.uid,
		loader: ({ params }) => this._work.offersOf(params),
	});

	protected readonly photo = computed(() => {
		const url = this._value()?.photoUrl ?? '';

		return url.startsWith('https://') ? url : '';
	});
	protected readonly hue = computed(() => hueOf(this._value()?.uid ?? ''));
	protected readonly initial = computed(() =>
		initials(this._value()?.name ?? '').replace('.', ''),
	);
	protected readonly results = computed(() => studentResults(this._value()?.uid ?? ''));
	protected readonly businesses = computed(() =>
		(this._value()?.candidate?.businesses ?? []).flatMap((slug) => getBusiness(slug) ?? []),
	);
	/** What an owner looks at first is on top: work, then lessons, then apps. */
	protected readonly awardGroups = computed(() =>
		(['owner', 'teacher', 'app'] as const satisfies AwardKind[]).flatMap((kind) => {
			const awards = (this._value()?.awards ?? [])
				.filter((award) => award.kind === kind)
				.map((award) => this._named(award));

			return awards.length ? [{ kind, ...awardKinds[kind], awards }] : [];
		}),
	);

	constructor() {
		injectPageName(() => (this.student.hasValue() ? (this.student.value()?.name ?? '') : ''));
		const router = inject(Router);

		void this._auth.whenReady().then((user) => {
			if (user) void this.roles.loadRequest().catch(() => undefined);
		});
		afterNextRender(() => this._ready.set(true));
		// there is no list of all students: the rankings have it
		effect(() => {
			if (this._ready() && !this._uid())
				void router.navigate(['/rankings'], {
					queryParams: { tab: 'students' },
					replaceUrl: true,
				});
		});
	}

	private _named(award: GivenAward) {
		const business = award.kind === 'owner' ? getBusiness(award.skill) : undefined;

		return {
			...award,
			name: business
				? this.text()(business.name)
				: (getCategory(award.skill)?.name ?? award.skill),
			path: business ? `/business/${award.skill}` : `/category/${award.skill}`,
		};
	}
}
