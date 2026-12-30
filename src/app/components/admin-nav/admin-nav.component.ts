import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { RoleService } from '../../feature/roles/role.service';

/** The admin pages, as a row of tabs above each of them. Only an admin sees it. */
@Component({
	selector: 'app-admin-nav',
	imports: [RouterLink, RouterLinkActive, TranslateDirective],
	template: `
		@if (admin()) {
			<nav aria-label="Admin pages" [translate]="{ ariaLabel: 'Admin pages' }">
				<ul class="tab-row">
					@for (link of links; track link.path) {
						<li class="flex-none">
							<a
								class="rating-tab theme-interactive theme-focus"
								routerLinkActive="is-active"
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

	protected readonly admin = computed(() => this._roles.role() === 'admin');
	protected readonly links = [
		{ label: 'Access', path: '/admin/access' },
		{ label: 'Schools', path: '/admin/schools' },
		{ label: 'Universities', path: '/admin/universities' },
		{ label: 'Academies', path: '/admin/academies' },
		{ label: 'App people', path: '/admin/people' },
		{ label: 'Inbox', path: '/inbox' },
	];
}
