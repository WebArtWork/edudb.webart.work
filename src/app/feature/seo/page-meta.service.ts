import { effect, inject, Service, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { MetaService } from '@wawjs/ngx-core';
import { TranslateService } from '@wawjs/ngx-translate';
import { companyProfile } from '../company/company.data';
import type { Text } from '../edudb/businesses.data';

/** A text to look up in `src/i18n`, or one that is in both languages already. */
export type Words = string | Text;

/**
 * Route data: the parts of the title and the description, joined with a space (none before `.` and `:`)
 * after they are translated.
 */
export interface PageWords {
	title: Words[];
	description: Words[];
}

/** Longer descriptions are cut by the search engines. */
const DESCRIPTION_LIMIT = 160;

/** Writes the title and description of the page in the language of the site, also while it is prerendered. */
@Service()
export class PageMetaService {
	private readonly _meta = inject(MetaService);
	private readonly _router = inject(Router);
	private readonly _translate = inject(TranslateService);
	private readonly _data = signal<Record<string, unknown> | null>(null);

	constructor() {
		this._router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
			if (!(event instanceof NavigationEnd)) return;

			let route = this._router.routerState.snapshot.root;

			while (route.firstChild) route = route.firstChild;
			this._data.set(route.data);
		});

		effect(() => {
			const data = this._data();

			if (!data) return;

			const page = (data['meta'] ?? {}) as { title?: string; description?: string };
			const words = data['words'] as PageWords | undefined;
			const title = words?.title ?? (page.title ? [page.title] : []);
			const description = words?.description ?? [
				page.description || companyProfile.defaultSeo.description,
			];

			this._meta.applyMeta({
				...page,
				...(title.length ? { title: this._join(title) } : {}),
				description: shorten(this._join(description)),
			});
		});
	}

	private _join(words: Words[]): string {
		const ukrainian = this._translate.language() === 'ua';

		return words
			.map((word) =>
				typeof word === 'string'
					? this._translate.translate(word)()
					: ukrainian
						? word.ua
						: word.en,
			)
			.join(' ')
			.replace(/ (?=[.:])/g, '');
	}
}

/** Whole sentences when enough of them fit, else whole words. */
function shorten(text: string): string {
	if (text.length <= DESCRIPTION_LIMIT) return text;

	const start = text.slice(0, DESCRIPTION_LIMIT);
	const sentence = start.lastIndexOf('. ') + 1;

	return sentence > 70
		? start.slice(0, sentence)
		: `${start.slice(0, start.lastIndexOf(' ')).replace(/[,.:;]$/, '')}…`;
}
