import { DOCUMENT } from '@angular/common';
import { afterNextRender, inject, Service, signal } from '@angular/core';
import { TranslateService } from '@wawjs/ngx-translate';
import { cities } from './cities.data';

const storageKey = 'edudb.city';

/**
 * The city chosen in the top bar. It applies to every page and stays on this device. A page opened with
 * `?city=Lviv` shows that city without replacing the visitor's own choice.
 */
@Service()
export class CityService {
	private readonly _window = inject(DOCUMENT).defaultView;
	private readonly _translate = inject(TranslateService);
	private readonly _city = signal('');

	/** One of `cities`; empty for all of them. */
	readonly city = this._city.asReadonly();

	constructor() {
		// the pages are prerendered for all cities, so the choice applies after hydration
		afterNextRender(() => {
			const shared = new URLSearchParams(this._window?.location.search).get('city') ?? '';

			this._city.set([shared, this._saved()].find((city) => cities.includes(city)) ?? '');
		});
	}

	/** Shows the city of an address without replacing the visitor's own choice. */
	show(city: string) {
		if (cities.includes(city)) this._city.set(city);
	}

	choose(city: string) {
		this._city.set(city);

		try {
			if (city) this._window?.localStorage.setItem(storageKey, city);
			else this._window?.localStorage.removeItem(storageKey);
		} catch {
			// storage is blocked: the choice lasts until the page is closed
		}
	}

	/** Whether a place belongs to the chosen city. A place without a city is never hidden. */
	matches(city: string): boolean {
		return !city || !this._city() || this.nameOf(city) === this._city();
	}

	/** The name in `cities` for a city typed in the language on screen. Another town stays as it is. */
	nameOf(city: string): string {
		const text = city.trim();

		return (
			cities.find((name) => name === text || this._translate.translate(name)() === text) ??
			text
		);
	}

	private _saved(): string {
		try {
			return this._window?.localStorage.getItem(storageKey) ?? '';
		} catch {
			return '';
		}
	}
}
