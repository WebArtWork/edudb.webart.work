import { businessRoles } from './business-roles.data';
import type { BusinessSlug } from './businesses.data';

/** The categories the roles of a business learn, the most common first. */
export function categoriesOfBusiness(slug: string): string[] {
	const counts = new Map<string, number>();

	for (const { categories } of businessRoles[slug as BusinessSlug]?.roles ?? [])
		for (const category of categories) counts.set(category, (counts.get(category) ?? 0) + 1);

	return [...counts].sort((a, b) => b[1] - a[1]).map(([category]) => category);
}
