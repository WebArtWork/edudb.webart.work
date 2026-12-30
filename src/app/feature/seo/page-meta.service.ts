import { DOCUMENT } from '@angular/common';
import { DestroyRef, effect, inject, Service, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { MetaService } from '@wawjs/ngx-core';
import { buildAbsoluteUrl } from '@wawjs/ngx-default';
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

/** Route data: where the page is on the site, and the app it is about. For the structured data. */
export interface PageSchema {
	/** The page is the last one. */
	crumbs: { name: Words; path: string }[];
	/** The address of an app that runs in the browser. */
	app?: { name: Words; url: string };
}

const SCHEMA_ID = 'page-structured-data';

/** Longer descriptions are cut by the search engines. */
const DESCRIPTION_LIMIT = 160;

/** Writes the title and description of the page in the language of the site, also while it is prerendered. */
@Service()
export class PageMetaService {
	private readonly _meta = inject(MetaService);
	private readonly _router = inject(Router);
	private readonly _translate = inject(TranslateService);
	private readonly _document = inject(DOCUMENT);
	/** Set by `injectPageName`. */
	readonly name = signal('');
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
				...(title.length ? { title: this.name() || this._join(title) } : {}),
				description: shorten(this._join(description)),
			});
			this._writeSchema(data['schema'] as PageSchema | undefined);
		});
	}

	/** The path to the page and its app, for search engines (schema.org). */
	private _writeSchema(schema: PageSchema | undefined) {
		// with the slash at the end, as in the canonical address and the sitemap
		const url = (path: string) =>
			buildAbsoluteUrl(companyProfile.siteUrl, path.replace(/\/?$/, '/'));
		let script = this._document.getElementById(SCHEMA_ID);

		if (!schema) {
			script?.remove();

			return;
		}
		if (!script) {
			script = this._document.createElement('script');
			script.id = SCHEMA_ID;
			script.setAttribute('type', 'application/ld+json');
			this._document.head.appendChild(script);
		}

		const { crumbs, app } = schema;
		const graph: object[] = [
			{
				'@type': 'BreadcrumbList',
				itemListElement: [{ name: 'Home', path: '/' }, ...crumbs].map(
					({ name, path }, index) => ({
						'@type': 'ListItem',
						position: index + 1,
						name: this._join([name]),
						item: url(path),
					}),
				),
			},
		];

		if (app)
			graph.push({
				'@type': 'WebApplication',
				name: this._join([app.name]),
				url: app.url,
				applicationCategory: 'EducationalApplication',
				operatingSystem: 'Any',
			});

		// `<` is escaped so no text can close the script element
		script.textContent = JSON.stringify({
			'@context': 'https://schema.org',
			'@graph': graph,
		}).replace(/</g, '\\u003c');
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

/**
 * The title of a page that shows one person or place by the fragment of its address, once it is known. Empty for
 * the title of the route. Call it in an injection context.
 */
export function injectPageName(name: () => string): void {
	const meta = inject(PageMetaService);

	effect(() => meta.name.set(name()));
	inject(DestroyRef).onDestroy(() => meta.name.set(''));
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
