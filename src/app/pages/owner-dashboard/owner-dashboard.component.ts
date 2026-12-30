import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AdminNavComponent } from '../../components/admin-nav/admin-nav.component';
import { CompanyJobsComponent } from '../../components/company-jobs/company-jobs.component';
import { CompanyStudentsComponent } from '../../components/company-students/company-students.component';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { RoleService } from '../../feature/roles/role.service';

/** The pages of an approved business owner (behind `ownerGuard`): /owner has the jobs, /owner/students the students. */
@Component({
	imports: [
		AdminNavComponent,
		CompanyJobsComponent,
		CompanyStudentsComponent,
		RouterLink,
		TranslateDirective,
	],
	template: `
		<div class="directory-page">
			<h1 class="sr-only" translate>Business owner</h1>
			<app-admin-nav />
			@if (company(); as company) {
				<p class="mt-6">
					<strong class="text-[var(--c-text-strong)]">{{ company.name }}</strong>
					<a
						class="text-link theme-focus ml-3"
						[routerLink]="['/business', company.business]"
						[fragment]="company.slug"
						translate
						>Your public page</a
					>
				</p>
				<div class="mt-6 max-w-3xl">
					@if (section === 'students') {
						<app-company-students [company]="company" />
					} @else {
						<app-company-jobs [company]="company" [own]="true" />
					}
				</div>
			}
		</div>
	`,
})
export class OwnerDashboardComponent {
	protected readonly company = inject(RoleService).company;
	protected readonly section = inject(ActivatedRoute).snapshot.data['section'] as
		'jobs' | 'students';
}
