import type { businesses, Text } from './businesses.data';

/** An app or a game about one kind of business. It has its own site, not a page on EduDB. */
export interface BusinessApp {
	/** Also its name in the visitor counts, see AppUsersService. */
	slug: string;
	business: (typeof businesses)[number]['slug'];
	name: string;
	tagline: Text;
	platforms: string;
	url: string;
	/** From the site of the app, 1200 by 630. */
	photo: string;
}

export const businessApps: readonly BusinessApp[] = [
	{
		slug: 'coffee-shop',
		business: 'coffee-shop',
		name: 'Coffee Shop Business Simulator',
		tagline: {
			en: 'A game: run your own coffee shop, hire a team and work in every role yourself. Free.',
			ua: 'Гра: керуйте власною кав’ярнею, наймайте команду й спробуйте себе в кожній ролі. Безкоштовно.',
		},
		platforms: 'Windows, Android',
		url: 'https://coffee-shop.webart.work/',
		photo: 'https://coffee-shop.webart.work/seo-image.jpg',
	},
];
