import { NgOptimizedImage } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslateService } from '@wawjs/ngx-translate';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { RatingTableComponent } from '../../components/rating-table/rating-table.component';
import { CityService } from '../../feature/edudb/city.service';
import { buildAppRating } from '../../feature/edudb/rating.data';
import { TagLinksComponent, type TagLink } from '../../components/tag-links/tag-links.component';
import { categories } from '../../feature/edudb/edudb.data';
import { appPhoto, catalogPhotoLoader, detailPhotoSizes } from '../../feature/edudb/edudb.media';
import { AppUsersComponent } from '../../components/app-users/app-users.component';
import { CityEmptyComponent } from '../../components/city-empty/city-empty.component';
import { getApp, teachersOfApp } from '../../feature/edudb/edudb.queries';
import { PublicTeachersService } from '../../feature/teachers/public-teachers.service';

@Component({
	providers: [catalogPhotoLoader],
	imports: [
		AppUsersComponent,
		CityEmptyComponent,
		NgOptimizedImage,
		RatingTableComponent,
		RouterLink,
		TagLinksComponent,
		TranslateDirective,
	],
	template: `
		@if (app) {
			<article class="directory-page">
				<header class="detail-hero">
					<div>
						<p class="eyebrow" translate>Education app</p>
						<h1 class="mt-2 text-5xl leading-tight" [translate]="app.name">
							{{ app.name }}
						</h1>
						<p
							class="mt-3 text-lg text-[var(--c-text-muted)]"
							[translate]="app.tagline"
						>
							{{ app.tagline }}
						</p>
						<app-app-users class="mt-4" [slug]="app.slug" />
						<p class="mt-4 max-w-[65ch]" [translate]="app.desc">{{ app.desc }}</p>
						<a
							class="action-link theme-focus mt-5"
							[href]="app.url"
							rel="noopener"
							[translate]="'Open {{name}}'"
							[vars]="openVars()"
						>
							Open {{ app.name }}
						</a>
						<p class="mt-4">
							<a
								class="theme-focus font-semibold underline"
								routerLink="/ask"
								[queryParams]="{ app: app.slug }"
								translate
								>Report or ask</a
							>
						</p>
					</div>
					<div class="detail-photo">
						<img
							[ngSrc]="photo.src" [ngSrcset]="photo.detailSrcset" [width]="photo.width"
							[height]="photo.height" [sizes]="photoSizes" alt="" priority
						/>
					</div>
				</header>

				<dl class="my-6 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
					<div
						class="rounded-[var(--radius-card)] border border-[var(--c-border)] bg-[var(--c-bg-secondary)] px-4 py-3.5"
					>
						<dt
							class="text-xs font-bold uppercase tracking-wider text-[var(--c-text-muted)]"
							translate
						>
							Price
						</dt>
						<dd
							class="mt-1 font-semibold text-[var(--c-text-strong)]"
							[translate]="app.price"
						>
							{{ app.price }}
						</dd>
					</div>
					<div
						class="rounded-[var(--radius-card)] border border-[var(--c-border)] bg-[var(--c-bg-secondary)] px-4 py-3.5"
					>
						<dt
							class="text-xs font-bold uppercase tracking-wider text-[var(--c-text-muted)]"
							translate
						>
							Platforms
						</dt>
						<dd
							class="mt-1 font-semibold text-[var(--c-text-strong)]"
							[translate]="app.platforms"
						>
							{{ app.platforms }}
						</dd>
					</div>
				</dl>

				<h2
					class="page-section-title mb-3 mt-10 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
					translate
				>
					What you get
				</h2>
				<ul class="list-disc space-y-1.5 pl-5 text-[var(--c-text)]">
					@for (feature of app.features; track feature) {
						<li [translate]="feature">{{ feature }}</li>
					}
				</ul>

				<h2
					class="page-section-title mb-3 mt-10 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
					translate
				>
					Ranking
				</h2>
				@if (rating().length) {
					<app-rating-table
						[rows]="rating()"
						caption="Students by their points in this app"
						nameLabel="Student"
					/>
				} @else {
					<app-city-empty text="Nobody is in the rating for this city yet." />
				}
				<p class="mt-2 text-sm text-[var(--c-text-muted)]">
					<a
						class="theme-focus underline"
						routerLink="/rankings"
						[queryParams]="{ tab: 'students', category: app.categories[0] }"
						translate
						>Full ranking</a
					>
				</p>
				<p class="mt-1 text-sm text-[var(--c-text-muted)]" translate>
					Points from this app count toward the ranking of its category.
				</p>

				<h2
					class="page-section-title mb-3 mt-10 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
					translate
				>
					Category
				</h2>
				<app-tag-links [items]="categoryLinks" />

				<h2
					class="page-section-title mb-3 mt-10 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
					translate
				>
					Recommended by
				</h2>
				@if (teacherLinks().length) {
					<app-tag-links [items]="teacherLinks()" />
				} @else if (elsewhere()) {
					<app-city-empty text="No teachers in this city yet." />
				} @else if (teacherDirectory.failed()) {
					<p class="text-[var(--c-text-muted)]" role="alert" translate>Teachers couldn’t be loaded.</p>
				} @else if (teacherDirectory.loaded()) {
					<p class="text-[var(--c-text-muted)]" translate>
						No teacher recommends this app yet.
					</p>
				} @else {
					<p class="text-[var(--c-text-muted)]" role="status" translate>Loading teachers…</p>
				}
			</article>
		}
	`,
})
export class AppDetailComponent {
	private readonly _translateService = inject(TranslateService);

	protected readonly app = getApp(inject(ActivatedRoute).snapshot.data['slug']);
	protected readonly photo = appPhoto(this.app?.slug ?? 'business');
	protected readonly photoSizes = detailPhotoSizes;
	private readonly _city = inject(CityService).city;
	protected readonly rating = computed(() => buildAppRating(this.app?.slug ?? '', this._city()));
	protected readonly openVars = computed(() => ({
		name: this._translateService.translate(this.app?.name ?? '')(),
	}));
	protected readonly categoryLinks: TagLink[] = categories
		.filter((category) => this.app?.categories.includes(category.slug))
		.map((category) => ({ label: category.name, path: `/category/${category.slug}` }));
	protected readonly teacherDirectory = inject(PublicTeachersService);
	/** Teachers who recommend this app exist, whatever their city. */
	protected readonly elsewhere = computed(
		() => !!this.app && teachersOfApp(this.teacherDirectory.teachers(), this.app).length > 0,
	);
	protected readonly teacherLinks = computed<TagLink[]>(() =>
		(this.app ? teachersOfApp(this.teacherDirectory.inCity(), this.app) : []).map((teacher) => ({
			label: teacher.name,
			path: '/teachers',
			fragment: teacher.slug,
		})),
	);

	constructor() {
		void this.teacherDirectory.load();
	}
}
