import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminNavComponent } from '../../components/admin-nav/admin-nav.component';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import type { TeacherRequest } from '../../feature/edudb/edudb.models';
import { AccessService } from '../../feature/roles/access.service';
import { TeachersService } from '../../feature/teachers/teachers.service';

/** Admin: approve or ignore the requests to become a teacher, and see the teachers. */
@Component({
	imports: [AdminNavComponent, RouterLink, TranslateDirective],
	template: `
		<div class="directory-page">
			<h1 class="sr-only" translate>Manage teachers</h1>
			<app-admin-nav />

			<h2
				class="page-section-title mb-4 mt-8 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
				translate
			>
				Teacher requests
			</h2>
			@if (access.requests().length) {
				<ul class="grid gap-3">
					@for (request of access.requests(); track request.uid) {
						<li class="group-card flex flex-wrap items-center justify-between gap-3">
							<div>
								<p class="font-semibold text-[var(--c-text-strong)]">
									{{ request.displayName || request.email }}
								</p>
								<p class="text-sm text-[var(--c-text-muted)]">
									{{ request.email }}
								</p>
							</div>
							@if (request.status !== 'approved') {
								<div class="flex flex-wrap items-center gap-2">
									@if (request.status === 'ignored') {
										<span
											class="text-sm font-semibold text-[var(--c-text-muted)]"
											translate
											>Ignored</span
										>
									}
									<button
										type="button"
										class="action-link theme-focus cursor-pointer disabled:cursor-default disabled:opacity-60"
										[disabled]="busy() === request.uid"
										(click)="approve(request)"
										translate
									>
										Approve
									</button>
									@if (request.status === 'pending') {
										<button
											type="button"
											class="group-button theme-focus"
											[disabled]="busy() === request.uid"
											(click)="ignore(request)"
											translate
										>
											Ignore
										</button>
									}
								</div>
							} @else {
								<span
									class="text-sm font-semibold text-[var(--c-text-muted)]"
									translate
									>Approved</span
								>
							}
						</li>
					}
				</ul>
			} @else if (access.failed()) {
				<p class="text-[var(--c-text-muted)]" translate>
					Could not load the list. Try again later.
				</p>
			} @else if (access.loaded()) {
				<p class="text-[var(--c-text-muted)]" translate>No requests yet.</p>
			} @else {
				<p class="text-[var(--c-text-muted)]" translate>Loading...</p>
			}

			<h2
				class="page-section-title mb-4 mt-12 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
				translate
			>
				Teachers
			</h2>
			@if (teachers.teachers().length) {
				<ul class="grid gap-3">
					@for (teacher of teachers.teachers(); track teacher.slug) {
						<li class="group-card flex flex-wrap items-center justify-between gap-3">
							<div>
								<p class="font-semibold text-[var(--c-text-strong)]">
									{{ teacher.name }}
								</p>
								<p class="text-sm text-[var(--c-text-muted)]">{{ teacher.slug }}</p>
							</div>
							<a
								class="theme-focus text-sm font-semibold text-[var(--c-primary)] underline"
								[routerLink]="['/admin/access', teacher.slug]"
								translate
							>
								Manage
							</a>
						</li>
					}
				</ul>
			} @else if (teachers.failed()) {
				<p class="text-[var(--c-text-muted)]" role="alert" translate>
					Could not load the list. Try again later.
				</p>
			} @else if (teachers.loaded()) {
				<p class="text-[var(--c-text-muted)]" translate>No teachers yet.</p>
			} @else {
				<p class="text-[var(--c-text-muted)]" translate>Loading...</p>
			}

			@if (error()) {
				<p class="mt-4 font-semibold text-red-600 dark:text-red-400" role="alert" translate>
					Something went wrong. Please try again.
				</p>
			}
		</div>
	`,
})
export class AdminAccessComponent {
	protected readonly access = inject(AccessService);
	protected readonly teachers = inject(TeachersService);

	protected readonly busy = signal('');
	protected readonly error = signal(false);

	constructor() {
		void this.access.load();
		void this.teachers.load();
	}

	protected approve(request: TeacherRequest) {
		return this._run(request, () => this.access.approve(request));
	}

	protected ignore(request: TeacherRequest) {
		return this._run(request, () => this.access.ignore(request));
	}

	private async _run(request: TeacherRequest, action: () => Promise<void>) {
		this.busy.set(request.uid);
		this.error.set(false);

		try {
			await action();
		} catch {
			this.error.set(true);
		} finally {
			this.busy.set('');
		}
	}
}
