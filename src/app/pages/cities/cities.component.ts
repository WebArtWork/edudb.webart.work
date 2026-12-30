import { afterNextRender, Component, computed, inject, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '@wawjs/ngx-translate';
import { cityList } from '../../feature/edudb/cities.data';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { searchText } from '../../feature/search-text';
import { latin } from '../../feature/settlements/latin';
import { SettlementsService } from '../../feature/settlements/settlements.service';

const kinds = [
	{ key: 'towns', label: 'Cities' },
	{ key: 'settlements', label: 'Settlements' },
	{ key: 'villages', label: 'Villages' },
] as const;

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

			<ul class="settlement-list">
				@for (city of shown(); track city.value) {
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
							<span translate>Population</span>: {{ city.population }}
						</p>
						@for (community of city.communities; track community.name) {
							<div class="mt-3">
								@if (community.name) {
									<h3 class="font-semibold text-[var(--c-text-strong)]">
										{{ community.name }}
									</h3>
								}
								@for (group of community.groups; track group.label) {
									<p class="break-words text-[var(--c-text)]">
										<span
											class="text-[var(--c-text-muted)]"
											[translate]="group.label"
											>{{ group.label }}</span>: {{ group.names }}
									</p>
								}
							</div>
						}
					</li>
				} @empty {
					<li>
						<p class="text-[var(--c-text-muted)]" role="status" translate>
							Nothing found
						</p>
					</li>
				}
			</ul>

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
	/** Loaded in the browser: the prerendered page has the cities only. */
	protected readonly settlements = resource({
		params: () => this._ready() || undefined,
		loader: () => this._settlements.load(),
	});

	private readonly _all = computed(() => {
		const ukrainian = this._language() === 'ua';
		const places = this.settlements.hasValue() ? this.settlements.value() : undefined;
		const name = (text: string) => {
			const shown = ukrainian ? text : latin(text);

			return { shown, search: searchText(shown) };
		};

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
				groups: kinds.map(({ key, label }) => ({
					label,
					names: community[key].map(name),
				})),
			})),
		}));
	});
	/** A city that is found keeps all its places; else only the places that are found stay. */
	protected readonly shown = computed(() => {
		const query = searchText(this.query());

		return this._all().flatMap((city) => {
			const whole = !query || city.search.some((text) => text.includes(query));
			const communities = city.communities.flatMap(({ name, groups }) => {
				const left = groups.flatMap(({ label, names }) => {
					const found = whole
						? names
						: names.filter(({ search }) => search.includes(query));

					return found.length
						? [{ label, names: found.map(({ shown }) => shown).join(', ') }]
						: [];
				});

				return left.length ? [{ name, groups: left }] : [];
			});

			return whole || communities.length ? [{ ...city, communities }] : [];
		});
	});

	constructor() {
		afterNextRender(() => this._ready.set(true));
	}
}
