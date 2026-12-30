import { NgOptimizedImage } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { AppCardComponent } from '../../components/app-card/app-card.component';
import { CityEmptyComponent } from '../../components/city-empty/city-empty.component';
import { RatingTableComponent } from '../../components/rating-table/rating-table.component';
import { BusinessCardComponent } from '../../components/business-card/business-card.component';
import { categoriesOfBusiness } from '../../feature/edudb/business-people';
import { businesses } from '../../feature/edudb/businesses.data';
import { CityService } from '../../feature/edudb/city.service';
import { buildRating } from '../../feature/edudb/rating.data';
import { TeacherCardComponent } from '../../components/teacher-card/teacher-card.component';
import {
	appsOfCategory,
	categoryGroups,
	getCategory,
	teachersOfCategory,
} from '../../feature/edudb/edudb.queries';
import { AppUsersService } from '../../feature/edudb/app-users.service';
import { subjectPhoto, catalogPhotoLoader, detailPhotoSizes } from '../../feature/edudb/edudb.media';
import { PublicTeachersService } from '../../feature/teachers/public-teachers.service';

@Component({
	providers: [catalogPhotoLoader],
	imports: [
		AppCardComponent,
		BusinessCardComponent,
		CityEmptyComponent,
		RatingTableComponent,
		NgOptimizedImage,
		RouterLink,
		TeacherCardComponent,
		TranslateDirective,
	],
	template: `
		@if (category) {
			<article class="directory-page">
				<header class="detail-hero">
					<div>
						<p
							class="text-xs font-bold uppercase tracking-[0.08em] text-[var(--c-primary)]"
							[translate]="groupLabel"
						>
							{{ groupLabel }}
						</p>
						<h1
							class="mt-2 text-4xl font-bold leading-[1.1] tracking-[-0.03em] text-[var(--c-text-strong)] sm:text-5xl"
							[translate]="category.name"
						>
							{{ category.name }}
						</h1>
						<p
							class="mt-4 max-w-[60ch] text-xl text-[var(--c-text-muted)]"
							[translate]="category.tagline"
						>
							{{ category.tagline }}
						</p>
						<p
							class="mt-4 max-w-[65ch] text-[var(--c-text)]"
							[translate]="category.desc"
						>
							{{ category.desc }}
						</p>
					</div>
					<div class="detail-photo">
						<img
							[ngSrc]="photo.src" [ngSrcset]="photo.detailSrcset" [width]="photo.width"
							[height]="photo.height" [sizes]="photoSizes" alt="" priority
						/>
					</div>
				</header>

				<h2
					class="page-section-title mb-4 mt-12 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
					translate
				>
					Apps
				</h2>
				@if (apps.length) {
					<ul class="catalog-grid">
						@for (app of appsByUsers(); track app.slug) {
							<li><app-app-card [app]="app" /></li>
						}
					</ul>
				} @else {
					<p class="text-[var(--c-text-muted)]" translate>No apps here yet.</p>
				}

				<h2
					class="page-section-title mb-4 mt-12 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
					translate
				>
					Ranking
				</h2>
				@if (apps.length > 1) {
					<p class="mb-3 text-[var(--c-text-muted)]" translate>
						Points from the apps above add up in this category.
					</p>
				}
				@if (rating().length) {
					<app-rating-table
						[rows]="rating()"
						caption="Students by their points in the apps"
						nameLabel="Student"
					/>
				} @else {
					<app-city-empty text="Nobody is in the rating for this city yet." />
				}
				<p class="mt-2 text-sm text-[var(--c-text-muted)]">
					<a
						class="theme-focus underline"
						routerLink="/rankings"
						[queryParams]="{ tab: 'students', category: category.slug }"
						translate
						>Full ranking</a
					>
				</p>

				<h2
					class="page-section-title mb-4 mt-12 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
					translate
				>
					Teachers
				</h2>
				@if (teachers().length) {
					<ul class="catalog-grid">
						@for (teacher of teachers(); track teacher.slug) {
							<li><app-teacher-card [teacher]="teacher" [category]="category.slug" /></li>
						}
					</ul>
				} @else if (elsewhere()) {
					<app-city-empty text="No teachers in this city yet." />
				} @else if (teacherDirectory.failed()) {
					<p class="text-[var(--c-text-muted)]" role="alert" translate>Teachers couldn’t be loaded.</p>
				} @else if (teacherDirectory.loaded()) {
					<p class="text-[var(--c-text-muted)]" translate>No teachers here yet.</p>
				} @else {
					<p class="text-[var(--c-text-muted)]" role="status" translate>Loading teachers…</p>
				}

				@if (businesses.length) {
					<h2
						class="page-section-title mb-4 mt-12 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
						translate
					>
						Businesses that need it
					</h2>
					<ul class="catalog-grid">
						@for (item of businesses; track item.slug) {
							<li><app-business-card [business]="item" /></li>
						}
					</ul>
				}
			</article>
		}
	`,
})
export class CategoryComponent {
	protected readonly category = getCategory(inject(ActivatedRoute).snapshot.data['slug']);
	protected readonly photo = subjectPhoto(this.category?.slug ?? 'business');
	protected readonly photoSizes = detailPhotoSizes;
	protected readonly apps = this.category ? appsOfCategory(this.category) : [];
	private readonly _city = inject(CityService).city;
	private readonly _appUsers = inject(AppUsersService);
	protected readonly appsByUsers = computed(() => this._appUsers.sort(this.apps));
	protected readonly teacherDirectory = inject(PublicTeachersService);
	protected readonly teachers = computed(() => {
		const category = this.category;

		return category ? teachersOfCategory(this.teacherDirectory.inCity(), category) : [];
	});
	/** Teachers of this category exist, whatever their city. */
	protected readonly elsewhere = computed(
		() =>
			!!this.category &&
			teachersOfCategory(this.teacherDirectory.teachers(), this.category).length > 0,
	);
	protected readonly rating = computed(() =>
		buildRating('students', { city: this._city(), category: this.category?.slug }, 10),
	);
	/** The businesses with a role that learns this. */
	protected readonly businesses = businesses.filter(({ slug }) =>
		categoriesOfBusiness(slug).includes(this.category?.slug ?? ''),
	);
	protected readonly groupLabel = this.category ? categoryGroups[this.category.group] : '';

	constructor() {
		void this.teacherDirectory.load();
	}
}
