import { Component, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { WorkService } from '../../feature/work/work.service';

/** The companies with the most open jobs. Loads the Firebase SDK, so the footer defers it. */
@Component({
	selector: 'app-top-companies',
	imports: [RouterLink, TranslateDirective],
	template: `
		<ol>
			@for (
				company of companies.hasValue() ? companies.value().slice(0, 5) : [];
				track company.uid
			) {
				<li>
					<a
						class="site-footer-link theme-focus"
						[routerLink]="['/business', company.business]"
						[fragment]="company.slug"
						>{{ company.name }}</a
					>
				</li>
			} @empty {
				@if (companies.error()) {
					<li class="text-sm text-[var(--c-text-muted)]" translate>
						Could not load the list. Try again later.
					</li>
				} @else if (!companies.isLoading()) {
					<li class="text-sm text-[var(--c-text-muted)]">
						<span translate>No companies here yet.</span>
						<a
							class="site-footer-link theme-focus ml-1 underline"
							routerLink="/profile"
							translate
							>Add yours</a
						>
					</li>
				}
			}
		</ol>
	`,
})
export class TopCompaniesComponent {
	private readonly _work = inject(WorkService);

	protected readonly companies = resource({ loader: () => this._work.rankedCompanies() });
}
