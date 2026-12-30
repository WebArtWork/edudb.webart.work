import { computed, inject, type Signal } from '@angular/core';
import { isActive, Router } from '@angular/router';

export interface MenuLink {
	label: string;
	path: string;
	icon: string;
	/** One of its pages is open. */
	active: Signal<boolean>;
}

/** The main menu, in the order of the top bar. Call it in an injection context. */
export function injectMenuLinks(): MenuLink[] {
	const router = inject(Router);
	const link = (label: string, path: string, icon: string, pages = path): MenuLink => {
		const list = isActive(path, router);
		const page = isActive(pages, router);

		return { label, path, icon, active: computed(() => list() || page()) };
	};

	return [
		link('Teachers', '/teachers', 'co_present'),
		link('Apps', '/apps', 'apps'),
		// one business is at /business/<slug>
		link('Businesses', '/businesses', 'storefront', '/business'),
		link('Rankings', '/rankings', 'leaderboard'),
	];
}
