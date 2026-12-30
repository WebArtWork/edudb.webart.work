import { NgOptimizedImage } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { type Params, RouterLink } from '@angular/router';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { injectTranslated } from '../../feature/i18n/translated';
import { AppCardComponent } from '../../components/app-card/app-card.component';
import { BusinessCardComponent } from '../../components/business-card/business-card.component';
import { CategoryCardComponent } from '../../components/category-card/category-card.component';
import { CityEmptyComponent } from '../../components/city-empty/city-empty.component';
import { FooterComponent } from '../../layouts/footer/footer.component';
import { RatingTableComponent } from '../../components/rating-table/rating-table.component';
import { TeacherCardComponent } from '../../components/teacher-card/teacher-card.component';
import { AppUsersService } from '../../feature/edudb/app-users.service';
import { businesses } from '../../feature/edudb/businesses.data';
import { apps, categories } from '../../feature/edudb/edudb.data';
import { catalogPhotoLoader } from '../../feature/edudb/edudb.media';
import { categoriesByGroup, categoryGroups } from '../../feature/edudb/edudb.queries';
import { CityService } from '../../feature/edudb/city.service';
import { buildRating } from '../../feature/edudb/rating.data';
import { FOUNDER_ROLES, INITIAL_AI_PROFILES } from '../../feature/chat/ai-profiles';
import { PublicTeachersService } from '../../feature/teachers/public-teachers.service';

@Component({
	imports: [
		AppCardComponent,
		BusinessCardComponent,
		CategoryCardComponent,
		CityEmptyComponent,
		FooterComponent,
		NgOptimizedImage,
		RatingTableComponent,
		RouterLink,
		TranslateDirective,
		TeacherCardComponent,
	],
	templateUrl: './landing.component.html',
	providers: [catalogPhotoLoader],
})
export class LandingComponent {
	private readonly _city = inject(CityService).city;
	private readonly _appUsers = inject(AppUsersService);

	/** Sections below the screen start when they are scrolled to; in another language than the prerendered one, at once. */
	protected readonly translated = injectTranslated();

	protected readonly facts = [
		{ label: 'Subjects', count: categories.length },
		{ label: 'Apps', count: apps.length },
		{ label: 'Businesses', count: businesses.length },
	];
	/** The parts of the platform. The list of schools is a tab of the rankings. */
	protected readonly parts: { path: string; query?: Params; icon: string; title: string; text: string }[] = [
		{
			path: '/apps',
			icon: 'apps',
			title: 'Learn in the apps',
			text: 'Practise school subjects, prepare for the НМТ, or try a new skill.',
		},
		{
			path: '/teachers',
			icon: 'co_present',
			title: 'Find a teacher',
			text: 'Find teachers by subject and city and see their group classes.',
		},
		{
			path: '/rankings',
			query: { tab: 'schools' },
			icon: 'school',
			title: 'Choose where to study',
			text: 'Compare schools, universities and academies and explore their courses.',
		},
		{
			path: '/businesses',
			icon: 'work_outline',
			title: 'Explore professions',
			text: 'See what people do at work, what to learn for each role, and which jobs are open.',
		},
	];
	protected readonly places = [
		{ label: 'Schools', tab: 'schools' },
		{ label: 'Universities', tab: 'universities' },
		{ label: 'Academies', tab: 'academies' },
	];
	protected readonly featuredBusinesses = businesses.filter(({ slug }) =>
		['coffee-shop', 'software-company', 'online-store'].includes(slug),
	);
	protected readonly groups = (['school', 'hobbies', 'work'] as const).map((key) => ({
		label: categoryGroups[key],
		categories: categoriesByGroup(key),
	}));
	protected readonly teachers = inject(PublicTeachersService);
	protected readonly featuredTeachers = computed(() => this.teachers.inCity().slice(0, 3));
	protected readonly featuredApps = computed(() => this._appUsers.apps().slice(0, 3));
	protected readonly topStudents = computed(() =>
		buildRating('students', { city: this._city() }, 5),
	);
	protected readonly team = INITIAL_AI_PROFILES.map((profile) => ({
		id: profile.id,
		name: profile.name,
		photo: profile.photo,
		role: FOUNDER_ROLES[profile.id],
		responsibilities: profile.expertise,
	}));

	constructor() {
		void this.teachers.load();
	}
}
