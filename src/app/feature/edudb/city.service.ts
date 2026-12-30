import { DOCUMENT } from '@angular/common';
import { afterNextRender, inject, Service, signal } from '@angular/core';
import { cities, cityName } from './cities.data';

const storageKey = 'edudb.city';

/** `?city=all`: the whole country, also for a visitor who has chosen a city. */
export const ALL_CITIES = 'all';

/**
 * The city chosen in the top bar. It applies to every page and stays on this device. A page opened with
 * `?city=Lviv` shows that city without replacing the visitor's own choice.
 */
@Service()
export class CityService {
	private readonly _window = inject(DOCUMENT).defaultView;
	private readonly _city = signal('');
	/** The whole country was asked for, by the address or in the top bar, and is not just the default. */
	private readonly _country = signal(false);

	/** One of `cities`; empty for all of them. */
	readonly city = this._city.asReadonly();

	constructor() {
		// the pages are prerendered for all cities, so the choice applies after hydration
		afterNextRender(() => {
			const shared = new URLSearchParams(this._window?.location.search).get('city') ?? '';

			if (shared === ALL_CITIES) {
				this._country.set(true);
				return;
			}

			this._city.set([shared, this._saved()].find((city) => cities.includes(city)) ?? '');
		});
	}

	/** Shows the city of an address without replacing the visitor's own choice. */
	show(city: string) {
		if (city === ALL_CITIES) {
			this._city.set('');
			this._country.set(true);
		} else if (cities.includes(city)) this._city.set(city);
	}

	/** The city for an address that shows the same to everybody; null when it needs none. */
	forAddress(): string | null {
		return this._city() || (this._country() || this._saved() ? ALL_CITIES : null);
	}

	choose(city: string) {
		this._city.set(city);
		this._country.set(!city);

		try {
			if (city) this._window?.localStorage.setItem(storageKey, city);
			else this._window?.localStorage.removeItem(storageKey);
		} catch {
			// storage is blocked: the choice lasts until the page is closed
		}
	}

	/** Whether a place belongs to the chosen city. A place without a city is never hidden. */
	matches(city: string): boolean {
		return !city || !this._city() || cityName(city) === this._city();
	}

	private _saved(): string {
		try {
			return this._window?.localStorage.getItem(storageKey) ?? '';
		} catch {
			return '';
		}
	}
}
