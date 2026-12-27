import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateDirective } from '@wawjs/ngx-translate';
import {
	businesses,
	businessGroups,
	type BusinessGroup,
} from '../../feature/edudb/businesses.data';
import { injectText } from '../../feature/edudb/businesses.queries';

@Component({
	imports: [RouterLink, TranslateDirective],
	template: `
		<div class="directory-page">
			<h1
				class="text-4xl font-bold leading-[1.1] tracking-[-0.03em] text-[var(--c-text-strong)] sm:text-5xl"
				translate
			>
				Businesses
			</h1>
			<p class="mt-4 max-w-[60ch] text-xl text-[var(--c-text-muted)]" translate>
				Choose a business that works in Ukraine and see who runs it and what to learn for
				each role.
			</p>
			@for (group of groups; track group.key) {
				<h2
					class="page-section-title mb-4 mt-12 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
				>
					{{ text()(group.label) }}
				</h2>
				<ul class="catalog-grid">
					@for (business of group.businesses; track business.slug) {
						<li>
							<a
								class="theme-interactive theme-focus rounded-[var(--radius-card)] border border-[var(--c-border)] bg-[var(--c-bg-secondary)] px-4 py-4 hover:border-[var(--c-primary)]"
								[routerLink]="['/business', business.slug]"
							>
								<span class="catalog-card-heading">
									<h3 class="catalog-card-title">{{ text()(business.name) }}</h3>
									<span
										class="catalog-card-arrow material-symbols-outlined"
										aria-hidden="true"
										>arrow_forward</span
									>
								</span>
								<p class="catalog-card-copy mt-2">{{ text()(business.tagline) }}</p>
							</a>
						</li>
					}
				</ul>
			}
		</div>
	`,
})
export class BusinessesComponent {
	protected readonly text = injectText();
	protected readonly groups = (Object.keys(businessGroups) as BusinessGroup[]).map((key) => ({
		key,
		label: businessGroups[key],
		businesses: businesses.filter((business) => business.group === key),
	}));
}
