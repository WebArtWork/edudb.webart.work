import { computed, inject, type Signal } from '@angular/core';
import { isActive, Router } from '@angular/router';

export interface MenuLink {
	label: string;
	path: string;
	icon: string;
	current: Signal<boolean>;
	/** One of its pages is open. */
	active: Signal<boolean>;
}

/** The main menu, in the order of the top bar. Call it in an injection context. */
export function injectMenuLinks(): MenuLink[] {
	const router = inject(Router);
	const link = (label: string, path: string, icon: string, related: string[] = []): MenuLink => {
		const current = isActive(path, router, { paths: 'exact', queryParams: 'ignored' });
		const pages = [path, ...related].map((url) =>
			isActive(url, router, { paths: 'subset', queryParams: 'ignored' }),
		);
		return { label, path, icon, current, active: computed(() => pages.some((page) => page())) };
	};

	return [
		link('Teachers', '/teachers', 'co_present'),
		link('Apps', '/apps', 'apps'),
		// one business is at /business/<slug>
		link('Businesses', '/businesses', 'storefront', ['/business']),
		link('Rankings', '/rankings', 'leaderboard', [
			'/ranking-rules', '/schools', '/universities', '/academies', '/students',
		]),
	];
}
