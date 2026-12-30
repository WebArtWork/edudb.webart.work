import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { RoleService } from '../../feature/roles/role.service';

const adminLinks = [
	{ label: 'Teachers', path: '/admin/access' },
	{ label: 'Business owners', path: '/admin/owners' },
	{ label: 'Schools', path: '/admin/schools' },
	{ label: 'Universities', path: '/admin/universities' },
	{ label: 'Academies', path: '/admin/academies' },
	{ label: 'App people', path: '/admin/people' },
	{ label: 'Inbox', path: '/inbox' },
];

const teacherLinks = [
	{ label: 'Group classes', path: '/teacher' },
	{ label: 'My page', path: '/teacher/page' },
];

const ownerLinks = [
	{ label: 'Jobs', path: '/owner' },
	{ label: 'Students', path: '/owner/students' },
];

/** The pages an admin, a teacher or a business owner works in, as a row of tabs above each of them. Other people see nothing. */
@Component({
	selector: 'app-admin-nav',
	imports: [RouterLink, RouterLinkActive, TranslateDirective],
	template: `
		@if (links().length) {
			<nav aria-label="Your work pages" [translate]="{ ariaLabel: 'Your work pages' }">
				<ul class="tab-row">
					@for (link of links(); track link.path) {
						<li class="flex-none">
							<a
								class="rating-tab theme-interactive theme-focus"
								routerLinkActive="is-active"
								[routerLinkActiveOptions]="{
									exact: link.path === '/teacher' || link.path === '/owner',
								}"
								ariaCurrentWhenActive="page"
								[routerLink]="link.path"
								[translate]="link.label"
								>{{ link.label }}</a
							>
						</li>
					}
				</ul>
			</nav>
		}
	`,
	host: { class: 'block' },
})
export class AdminNavComponent {
	private readonly _roles = inject(RoleService);

	protected readonly links = computed(() => {
		if (this._roles.role() === 'admin') return adminLinks;

		return [
			...(this._roles.role() === 'teacher' ? teacherLinks : []),
			...(this._roles.company() ? ownerLinks : []),
		];
	});
}
