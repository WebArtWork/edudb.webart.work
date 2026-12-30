import { Component } from '@angular/core';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { BusinessCardComponent } from '../../components/business-card/business-card.component';
import {
	businesses,
	businessGroups,
	type BusinessGroup,
} from '../../feature/edudb/businesses.data';
import { injectText } from '../../feature/edudb/businesses.queries';

@Component({
	imports: [BusinessCardComponent, TranslateDirective],
	template: `
		<div class="directory-page">
			<h1 class="sr-only" translate>Businesses</h1>
			@for (group of groups; track group.key) {
				<h2
					class="page-section-title mb-4 mt-12 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
				>
					{{ text()(group.label) }}
				</h2>
				<ul class="catalog-grid">
					@for (business of group.businesses; track business.slug) {
						<li><app-business-card [business]="business" /></li>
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
