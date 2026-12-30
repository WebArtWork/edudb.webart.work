import { computed, inject, type Signal } from '@angular/core';
import { TranslateService } from '@wawjs/ngx-translate';
import type { CheckOption } from '../../components/check-list/check-list.component';
import { businesses } from './businesses.data';
import { injectText } from './businesses.queries';
import { cities } from './cities.data';
import { categories } from './edudb.data';

/** Lists for form fields, in the language of the page. Call them in an injection context. */
export function injectCategoryOptions(): Signal<CheckOption[]> {
	const translate = inject(TranslateService);

	return computed(() =>
		categories.map(({ slug, name }) => ({ value: slug, label: translate.translate(name)() })),
	);
}

export function injectCityOptions(): Signal<CheckOption[]> {
	const translate = inject(TranslateService);

	return computed(() =>
		cities
			.map((city) => ({ value: city, label: translate.translate(city)() }))
			.sort((a, b) => a.label.localeCompare(b.label)),
	);
}

export function injectBusinessOptions(): Signal<CheckOption[]> {
	const text = injectText();

	return computed(() =>
		businesses.map(({ slug, name }) => ({ value: slug, label: text()(name) })),
	);
}
