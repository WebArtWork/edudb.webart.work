import { afterNextRender, computed, inject, type Signal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { categories } from './edudb.data';

export interface CategoryQuery {
	/** The slug of the chosen category, empty for all of them. */
	category: Signal<string>;
	choose(category: string): void;
}

/** The category filter of a list page, kept in the address: `?category=maths`. */
export function injectCategoryQuery(): CategoryQuery {
	const router = inject(Router);
	const route = inject(ActivatedRoute);
	const query = toSignal(route.queryParamMap);
	/** The page is prerendered without a query, so the category from the address applies after hydration. */
	const hydrated = signal(false);

	afterNextRender(() => hydrated.set(true));

	return {
		category: computed(() => {
			const slug = hydrated() ? query()?.get('category') : '';

			return categories.find((category) => category.slug === slug)?.slug ?? '';
		}),
		choose: (category) => {
			void router.navigate([], {
				relativeTo: route,
				queryParams: { category: category || null },
				queryParamsHandling: 'merge',
				replaceUrl: true,
			});
		},
	};
}
