import { NgOptimizedImage } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { AppCardComponent } from '../../components/app-card/app-card.component';
import { CategoryCardComponent } from '../../components/category-card/category-card.component';
import { RatingTableComponent } from '../../components/rating-table/rating-table.component';
import { TeacherCardComponent } from '../../components/teacher-card/teacher-card.component';
import { apps } from '../../feature/edudb/edudb.data';
import { categoriesByGroup, categoryGroups } from '../../feature/edudb/edudb.queries';
import { buildRating } from '../../feature/edudb/rating.data';
import { FOUNDER_ROLES, INITIAL_AI_PROFILES } from '../../feature/chat/ai-profiles';
import { PublicTeachersService } from '../../feature/teachers/public-teachers.service';

@Component({
	imports: [
		AppCardComponent,
		CategoryCardComponent,
		NgOptimizedImage,
		RatingTableComponent,
		RouterLink,
		TranslateDirective,
		TeacherCardComponent,
	],
	templateUrl: './landing.component.html',
})
export class LandingComponent {
	protected readonly groups = (['school', 'hobbies', 'work'] as const).map((key) => ({
		label: categoryGroups[key],
		categories: categoriesByGroup(key),
	}));
	protected readonly teachers = inject(PublicTeachersService);
	protected readonly featuredTeachers = computed(() => this.teachers.teachers().slice(0, 3));
	protected readonly featuredApps = apps.slice(0, 3);
	protected readonly topStudents = buildRating('students', {}, 5);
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
