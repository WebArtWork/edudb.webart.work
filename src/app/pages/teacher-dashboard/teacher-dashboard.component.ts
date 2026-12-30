import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AdminNavComponent } from '../../components/admin-nav/admin-nav.component';
import { OwnGroupsComponent } from '../../components/own-groups/own-groups.component';
import { TeacherFormComponent } from '../../components/teacher-form/teacher-form.component';
import { AuthService } from '../../feature/auth/auth.service';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { TeachersService } from '../../feature/teachers/teachers.service';

/**
 * The pages of an approved teacher (behind `teacherGuard`): /teacher has the group classes, /teacher/page the
 * categories and the public page. A new one needs a route with its own `section` and a tab in `AdminNavComponent`.
 */
@Component({
	imports: [
		AdminNavComponent,
		OwnGroupsComponent,
		RouterLink,
		TeacherFormComponent,
		TranslateDirective,
	],
	template: `
		<div class="directory-page">
			<h1 class="sr-only" translate>Teacher dashboard</h1>
			<app-admin-nav />

			<div class="mt-8 max-w-3xl">
				@if (teacher(); as teacher) {
					@if (section === 'page') {
						<div class="mb-4 flex flex-wrap items-baseline justify-between gap-3">
							<h2 class="page-section-title text-2xl font-bold" translate>My page</h2>
							<a
								class="theme-focus text-sm font-semibold text-[var(--c-primary)] underline"
								routerLink="/teachers"
								[fragment]="teacher.slug"
								translate
							>
								Open the page
							</a>
						</div>
						<app-teacher-form [teacher]="teacher" />
					} @else {
						@if (!teacher.categories.length) {
							<p class="group-card mb-6 text-[var(--c-text)]">
								<span translate>First choose the categories you teach.</span>
								<a
									class="theme-focus ml-1 font-semibold text-[var(--c-primary)] underline"
									routerLink="/teacher/page"
									translate
									>My page</a
								>
							</p>
						}
						<app-own-groups [teacher]="teacher" />
					}
				} @else if (teachers.failed()) {
					<p class="text-[var(--c-text-muted)]" role="alert" translate>
						Could not load the list. Try again later.
					</p>
				} @else if (teachers.loaded()) {
					<p class="text-[var(--c-text-muted)]" translate>
						Your teacher page was not found.
					</p>
				} @else {
					<p class="text-[var(--c-text-muted)]" translate>Loading...</p>
				}
			</div>
		</div>
	`,
})
export class TeacherDashboardComponent {
	protected readonly teachers = inject(TeachersService);
	private readonly _auth = inject(AuthService);

	protected readonly section = inject(ActivatedRoute).snapshot.data['section'] as
		'groups' | 'page';
	protected readonly teacher = computed(() =>
		this.teachers.teachers().find((item) => item.uid === this._auth.user()?.uid),
	);

	constructor() {
		void this.teachers.load();
	}
}
