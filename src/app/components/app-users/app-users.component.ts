import { Component, computed, inject, input } from '@angular/core';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { AppUsersService } from '../../feature/edudb/app-users.service';

const numbers = new Intl.NumberFormat('uk');

/** How many people use an app, in total and this week. Empty when it is not known. */
@Component({
	selector: 'app-app-users',
	imports: [TranslateDirective],
	template: `
		@if (users(); as users) {
			<ul class="flex flex-wrap gap-2 text-sm text-[var(--c-text)]">
				<li class="stat-chip">
					<span translate>Users</span>
					<strong>{{ users.total }}</strong>
				</li>
				<li class="stat-chip">
					<span translate>This week</span>
					<strong>{{ users.week }}</strong>
				</li>
			</ul>
		}
	`,
	host: { class: 'block' },
})
export class AppUsersComponent {
	private readonly _appUsers = inject(AppUsersService);

	/** The slug of the app. */
	readonly slug = input.required<string>();

	protected readonly users = computed(() => {
		const users = this._appUsers.of(this.slug());

		return users && { total: numbers.format(users.total), week: numbers.format(users.week) };
	});
}
