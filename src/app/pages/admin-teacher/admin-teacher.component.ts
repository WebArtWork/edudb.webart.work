import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AdminNavComponent } from '../../components/admin-nav/admin-nav.component';
import { OwnGroupsComponent } from '../../components/own-groups/own-groups.component';
import { TeacherFormComponent } from '../../components/teacher-form/teacher-form.component';
import type { Teacher } from '../../feature/edudb/edudb.data';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { AccessService } from '../../feature/roles/access.service';
import { TeachersService } from '../../feature/teachers/teachers.service';

/** Admin: everything of one teacher: the page, the categories, the group classes, and taking the role away. */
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
			<app-admin-nav />

			<div class="mt-8 max-w-3xl">
				@if (teacher(); as teacher) {
					<div class="mb-4 flex flex-wrap items-baseline justify-between gap-3">
						<h1 class="page-section-title text-2xl font-bold">{{ teacher.name }}</h1>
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
					<app-own-groups class="mt-12" [teacher]="teacher" />

					<h2 class="page-section-title mb-3 mt-12 text-2xl font-bold" translate>
						Remove from teachers
					</h2>
					<p class="mb-4 text-[var(--c-text-muted)]" translate>
						Deletes the teacher's page and group classes with their students. The
						account stays, and you can approve the request again.
					</p>
					<button
						type="button"
						class="group-button theme-focus"
						[disabled]="busy()"
						(click)="confirming() ? remove(teacher) : confirming.set(true)"
						[translate]="confirming() ? 'Confirm delete' : 'Remove from teachers'"
					>
						{{ confirming() ? 'Confirm delete' : 'Remove from teachers' }}
					</button>
					@if (error()) {
						<p
							class="mt-3 font-semibold text-red-600 dark:text-red-400"
							role="alert"
							translate
						>
							Something went wrong. Please try again.
						</p>
					}
				} @else if (teachers.failed()) {
					<p class="text-[var(--c-text-muted)]" role="alert" translate>
						Could not load the list. Try again later.
					</p>
				} @else if (teachers.loaded()) {
					<p class="text-[var(--c-text-muted)]" translate>This teacher was not found.</p>
				} @else {
					<p class="text-[var(--c-text-muted)]" translate>Loading...</p>
				}
			</div>
		</div>
	`,
})
export class AdminTeacherComponent {
	private readonly _access = inject(AccessService);
	private readonly _router = inject(Router);
	private readonly _slug = inject(ActivatedRoute).snapshot.paramMap.get('slug');

	protected readonly teachers = inject(TeachersService);
	protected readonly teacher = computed(() =>
		this.teachers.teachers().find(({ slug }) => slug === this._slug),
	);
	protected readonly confirming = signal(false);
	protected readonly busy = signal(false);
	protected readonly error = signal(false);

	constructor() {
		void this.teachers.load();
	}

	protected async remove(teacher: Teacher) {
		this.busy.set(true);
		this.error.set(false);

		try {
			await this._access.removeTeacher(teacher);
			await this._router.navigateByUrl('/admin/access');
		} catch {
			this.error.set(true);
		} finally {
			this.busy.set(false);
			this.confirming.set(false);
		}
	}
}
