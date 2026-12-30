import { Component, computed, inject } from '@angular/core';
import { type Params, RouterLink } from '@angular/router';
import { companyProfile } from '../../feature/company/company.data';
import { AppUsersService } from '../../feature/edudb/app-users.service';
import { businesses } from '../../feature/edudb/businesses.data';
import { injectText } from '../../feature/edudb/businesses.queries';
import { apps, categories } from '../../feature/edudb/edudb.data';
import { buildRating } from '../../feature/edudb/rating.data';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { TopCompaniesComponent } from './top-companies.component';

const TOP = 5;

interface FooterPageLink {
	label: string;
	path: string;
	query?: Params;
	fragment?: string;
}

/** The footer of the landing page: every public page of the platform and the best of each list. */
@Component({
	selector: 'app-footer',
	imports: [RouterLink, TopCompaniesComponent, TranslateDirective],
	templateUrl: './footer.component.html',
})
export class FooterComponent {
	private readonly _appUsers = inject(AppUsersService);
	private readonly _text = injectText();

	protected readonly company = companyProfile;
	protected readonly currentYear = new Date().getFullYear();
	protected readonly groups: { title: string; links: FooterPageLink[] }[] = [
		{
			title: 'Explore EduDB',
			links: [
				{ label: 'Teachers', path: '/teachers' },
				{ label: 'Apps', path: '/apps' },
				{ label: 'Businesses', path: '/businesses' },
				{ label: 'Categories', path: '/', fragment: 'home-categories' },
				{ label: 'Cities and villages', path: '/cities' },
			],
		},
		{
			title: 'Rankings',
			links: [
				{ label: 'All rankings', path: '/rankings' },
				...(['Schools', 'Universities', 'Academies', 'Businesses', 'Students'] as const).map((label) => ({
					label,
					path: '/rankings',
					query: { tab: label.toLowerCase() },
				})),
				{ label: 'Ranking rules', path: '/ranking-rules' },
			],
		},
		{
			title: 'Account and help',
			links: [
				{ label: 'Sign in', path: '/sign' },
				{ label: 'Profile', path: '/profile' },
				{ label: 'Ask about an app', path: '/ask' },
				{ label: 'AI chat: Denys', path: '/chat/denys' },
				{ label: 'AI chat: Nadia', path: '/chat/nadia' },
			],
		},
	];

	protected readonly topTeachers = buildRating('teachers', {}, TOP);
	protected readonly topApps = computed(() => this._appUsers.apps().slice(0, TOP));

	/** Every page of a subject, an app and a kind of business. */
	protected readonly directory = computed(() => [
		{
			title: 'Subjects',
			links: categories.map(({ slug, name }) => ({ label: name, path: `/category/${slug}` })),
		},
		{
			title: 'All apps',
			links: apps.map(({ slug, name }) => ({ label: name, path: `/apps/${slug}` })),
		},
		{
			title: 'Kinds of business',
			links: businesses.map(({ slug, name }) => ({
				label: this._text()(name),
				path: `/business/${slug}`,
			})),
		},
	]);
}
