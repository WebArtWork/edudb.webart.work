import { computed, inject, type Signal } from '@angular/core';
import { LanguageService } from '@wawjs/ngx-translate';
import { environment } from '../../../environments/environment';

/**
 * The page is shown in another language than it was prerendered in. For `@defer (hydrate on viewport; hydrate when
 * translated())`: such a page has to start at once, or the parts below the screen would stay in Ukrainian.
 */
export function injectTranslated(): Signal<boolean> {
	const language = inject(LanguageService).language;

	return computed(() => language() !== environment.defaultLanguage);
}
