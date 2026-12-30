import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { injectText, type BusinessItem } from '../../feature/edudb/businesses.queries';

@Component({
	selector: 'app-business-card',
	imports: [RouterLink],
	template: `
		<a
			class="theme-interactive theme-focus block h-full rounded-[var(--radius-card)] border border-[var(--c-border)] bg-[var(--c-bg-secondary)] px-4 py-4 hover:border-[var(--c-primary)]"
			[routerLink]="['/business', business().slug]"
		>
			<span class="catalog-card-heading">
				<h3 class="catalog-card-title">{{ text()(business().name) }}</h3>
				<span class="catalog-card-arrow material-symbols-outlined" aria-hidden="true"
					>arrow_forward</span
				>
			</span>
			<p class="catalog-card-copy mt-2">{{ text()(business().tagline) }}</p>
		</a>
	`,
})
export class BusinessCardComponent {
	readonly business = input.required<BusinessItem>();

	protected readonly text = injectText();
}
