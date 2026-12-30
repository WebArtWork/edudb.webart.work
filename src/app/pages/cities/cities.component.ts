import { afterNextRender, Component, computed, inject, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService, TranslateService } from '@wawjs/ngx-translate';
import { cityList } from '../../feature/edudb/cities.data';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { injectTranslated } from '../../feature/i18n/translated';
import { searchText } from '../../feature/search-text';
import { latin } from '../../feature/settlements/latin';
import { SettlementsService } from '../../feature/settlements/settlements.service';

const kinds = [
	{ key: 'towns', label: 'Cities' },
	{ key: 'settlements', label: 'Settlements' },
	{ key: 'villages', label: 'Villages' },
] as const;

/** So many cities start at a time, when they are scrolled to: all of them at once are slow on a phone. */
const partSize = 10;

/** The cities of the top bar, the largest first, each with the smaller places around it. */
@Component({
	imports: [RouterLink, TranslateDirective],
	template: `
		<div class="directory-page">
			<h1 class="sr-only" translate>Cities and villages of Ukraine</h1>
			<label class="form-field max-w-md">
				<span translate>Find a city or village</span>
				<input
					#field
					type="search"
					class="theme-focus"
					autocomplete="off"
					(input)="query.set(field.value)"
				/>
			</label>

			@if (settlements.error()) {
				<p class="mt-5 text-[var(--c-text-muted)]" role="alert" translate>
					Could not load the villages. Try again later.
				</p>
			}

			<div class="settlement-list">
				@for (part of parts(); track part.key) {
					<!-- a list of its own: a part that has not started leaves only together with its element -->
					<ul>
						@defer (
							on viewport;
							on idle;
							hydrate on viewport({ rootMargin: '800px' });
							hydrate when translated()
						) {
							@for (city of part.cities; track city.value) {
								<li class="settlement-city">
									<h2 class="text-xl font-bold text-[var(--c-text-strong)]">
										<a
											class="theme-focus underline-offset-4 hover:underline"
											routerLink="/rankings"
											[queryParams]="{ city: city.value }"
											>{{ city.label }}</a
										>
									</h2>
									<p class="text-sm text-[var(--c-text-muted)]">
										{{ populationLabel() }}: {{ city.population }}
									</p>
									@defer (on viewport({ rootMargin: '800px' })) {
										@for (community of city.communities; track community.name) {
											<div class="settlement-community">
												@if (community.name) {
													<h3
														class="font-semibold text-[var(--c-text-strong)]"
													>
														{{ community.name }}
													</h3>
												}
												@for (
													group of community.groups;
													track group.label
												) {
													<p class="break-words text-[var(--c-text)]">
														<span
															class="text-[var(--c-text-muted)]"
															[translate]="group.label"
															>{{ group.label }}</span>:
														{{ text(group.names) }}
													</p>
												}
											</div>
										}
									} @placeholder {
										<div></div>
									}
								</li>
							}
						} @placeholder {
							<li class="settlement-part" aria-hidden="true"></li>
						}
					</ul>
				} @empty {
					<p class="text-[var(--c-text-muted)]" role="status" translate>Nothing found</p>
				}
			</div>

			<div class="mt-10 grid max-w-[75ch] gap-2 text-sm text-[var(--c-text-muted)]">
				<p translate>
					The first cities of the list have more than 10,000 people. Smaller places are
					under the city of their community, or under the main city of their district.
				</p>
				<p translate>
					Population: State Statistics Service, 1 January 2022; Crimea and Sevastopol, 1
					January 2014. Places: state register, 7 July 2026.
				</p>
			</div>
		</div>
	`,
})
export class CitiesComponent {
	private readonly _language = inject(LanguageService).language;
	private readonly _settlements = inject(SettlementsService);
	private readonly _ready = signal(false);

	protected readonly query = signal('');
	protected readonly translated = injectTranslated();
	/** Once for all the cities: a directive in each of them is slow. */
	protected readonly populationLabel = inject(TranslateService).translate('Population');
	/** Loaded in the browser: the prerendered page has the cities only. */
	protected readonly settlements = resource({
		params: () => this._ready() || undefined,
		loader: () => this._settlements.load(),
	});

	/** The register has the names in Ukrainian. */
	private readonly _shownName = computed(() =>
		this._language() === 'ua' ? (name: string) => name : latin,
	);
	/** What `text` has made, until the language changes. */
	private readonly _texts = computed(() => {
		this._shownName();

		return new WeakMap<string[], string>();
	});
	private readonly _all = computed(() => {
		const ukrainian = this._language() === 'ua';
		const places = this.settlements.hasValue() ? this.settlements.value() : undefined;

		return cityList.map(([value, label, population]) => ({
			value,
			label: ukrainian ? label : value,
			search: [searchText(value), searchText(label)],
			// a space that does not break the number
			population: String(population).replace(/\B(?=(\d{3})+$)/g, '\u00a0'),
			communities: (places?.get(value) ?? []).map((community) => ({
				name:
					community.name &&
					(ukrainian
						? `${community.name} громада`
						: `${latin(community.name)} community`),
				groups: kinds.map(({ key, label }) => ({ label, names: community[key] })),
			})),
		}));
	});
	/** A city that is found keeps all its places; else only the places that are found stay. */
	protected readonly shown = computed(() => {
		const query = searchText(this.query());
		const shownName = this._shownName();

		return this._all().flatMap((city) => {
			const whole = !query || city.search.some((text) => text.includes(query));
			const communities = city.communities.flatMap(({ name, groups }) => {
				const left = groups.flatMap(({ label, names }) => {
					const found = whole
						? names
						: names.filter((name) => searchText(shownName(name)).includes(query));

					return found.length ? [{ label, names: found }] : [];
				});

				return left.length ? [{ name, groups: left }] : [];
			});

			return whole || communities.length ? [{ ...city, communities }] : [];
		});
	});

	protected readonly parts = computed(() => {
		const cities = this.shown();

		return Array.from({ length: Math.ceil(cities.length / partSize) }, (_, index) => {
			const part = cities.slice(index * partSize, (index + 1) * partSize);

			return { key: part.map(({ value }) => value).join(), cities: part };
		});
	});

	/** Asked only for the places that are drawn: there are 29,000. */
	protected text(names: string[]): string {
		const texts = this._texts();
		const text = texts.get(names) ?? names.map((name) => this._shownName()(name)).join(', ');

		texts.set(names, text);

		return text;
	}

	constructor() {
		afterNextRender(() => this._ready.set(true));
	}
}
