import { Component, computed, input } from '@angular/core';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { ratingPlace, type RatingKind } from '../../feature/edudb/rating.data';

/** The place of a teacher or school in the rating of Ukraine and of their city. */
@Component({
	selector: 'app-rating-places',
	imports: [TranslateDirective],
	template: `
		@if (place(); as place) {
			<p class="sr-only" translate>Place in the rating</p>
			<ul class="flex flex-wrap gap-2 text-sm text-[var(--c-text)]">
				<li class="stat-chip">
					<span translate>Ukraine</span>
					<strong>#{{ place.country }}</strong>
				</li>
				@if (place.city) {
					<li class="stat-chip">
						<span [translate]="place.cityName">{{ place.cityName }}</span>
						<strong>#{{ place.city }}</strong>
					</li>
				}
			</ul>
		} @else if (city()) {
			<p class="text-sm text-[var(--c-text)]">
				<span class="stat-chip" [translate]="city()">{{ city() }}</span>
			</p>
		}
	`,
	host: { class: 'block' },
})
export class RatingPlacesComponent {
	readonly kind = input.required<RatingKind>();
	/** The slug of the teacher or school. */
	readonly slug = input.required<string>();
	/** Shown alone while there is no place in the rating. */
	readonly city = input('');

	protected readonly place = computed(() => ratingPlace(this.kind(), this.slug()));
}
