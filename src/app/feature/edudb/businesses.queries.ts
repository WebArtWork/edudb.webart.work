import { computed, inject, type Signal } from '@angular/core';
import { LanguageService } from '@wawjs/ngx-translate';
import { businesses, type Text } from './businesses.data';

export type BusinessItem = (typeof businesses)[number];

export const getBusiness = (slug: string): BusinessItem | undefined =>
	businesses.find((business) => business.slug === slug);

/** Picks the text of the current language. Call it in an injection context. */
export function injectText(): Signal<(text: Text) => string> {
	const language = inject(LanguageService).language;

	return computed(() => {
		const key = language() === 'ua' ? 'ua' : 'en';

		return (text) => text[key];
	});
}
