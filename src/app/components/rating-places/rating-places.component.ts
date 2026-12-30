import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { ALL_CITIES } from '../../feature/edudb/city.service';
import { categories } from '../../feature/edudb/edudb.data';
import { ratingPlace, type RatingKind } from '../../feature/edudb/rating.data';

/** A place in the whole country says more than the same place in a city. */
const COUNTRY_WEIGHT = 3;
const CITY_WEIGHT = 1;

/**
 * The places of a teacher or school in the rating of Ukraine and of their city: in each of the given categories,
 * or over all categories without them. The best come first: the weight divided by the place, so #2 in Ukraine
 * (3 / 2) is before #1 in the city (1 / 1). Each one opens its rating.
 */
@Component({
	selector: 'app-rating-places',
	imports: [RouterLink, TranslateDirective],
	template: `
		@if (tags().length) {
			<p class="sr-only" translate>Place in the rating</p>
			<ul class="rating-places" [class.is-row]="row()">
				@for (tag of tags(); track tag.id) {
					<li>
						<a
							class="stat-chip theme-interactive"
							routerLink="/rankings"
							[queryParams]="tag.query"
						>
							@if (tag.category) {
								<span [translate]="tag.category">{{ tag.category }}</span>
							}
							<span [translate]="tag.area">{{ tag.area }}</span>
							<strong>#{{ tag.place }}</strong>
						</a>
					</li>
				}
			</ul>
		}
	`,
	host: { class: 'block min-w-0' },
})
export class RatingPlacesComponent {
	readonly kind = input.required<RatingKind>();
	/** The slug of the teacher or school. */
	readonly slug = input.required<string>();
	/** Category slugs. */
	readonly categories = input<string[]>([]);
	/** One line that scrolls sideways, so cards with many tags are not higher. */
	readonly row = input(false);

	protected readonly tags = computed(() => {
		const slugs = this.categories();

		return (slugs.length ? slugs : [''])
			.flatMap((slug) => {
				const place = ratingPlace(this.kind(), this.slug(), slug);

				if (!place) return [];

				const category = categories.find((item) => item.slug === slug)?.name ?? '';
				const query = {
					tab: this.kind() === 'teachers' ? null : this.kind(),
					category: slug || null,
				};
				const country = {
					id: `${slug}:country`,
					category,
					area: 'Ukraine',
					place: place.country,
					score: COUNTRY_WEIGHT / place.country,
					query: { ...query, city: ALL_CITIES },
				};

				return place.city
					? [
							country,
							{
								id: `${slug}:city`,
								category,
								area: place.cityName,
								place: place.city,
								score: CITY_WEIGHT / place.city,
								query: { ...query, city: place.cityName },
							},
						]
					: [country];
			})
			.sort((a, b) => b.score - a.score || a.place - b.place);
	});
}
