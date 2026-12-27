import { Routes } from '@angular/router';
import { buildAbsoluteUrl, buildRouteMeta } from '@wawjs/ngx-default';
import { businesses } from './feature/edudb/businesses.data';
import { apps, categories } from './feature/edudb/edudb.data';
import {
	adminGuard,
	authGuard,
	directorGuard,
	guestGuard,
	notOnboardedGuard,
	onboardedGuard,
	teacherGuard,
} from './feature/auth/auth.guard';
import { INITIAL_AI_PROFILES } from './feature/chat/ai-profiles';
import { companyProfile } from './feature/company/company.data';

function routeMeta(path: string) {
	const filename = path.slice(1).replaceAll('/', '-') || 'home';

	return {
		...buildRouteMeta(companyProfile, path),
		image: buildAbsoluteUrl(companyProfile.siteUrl, '/social/' + filename + '.jpg'),
	};
}

const notFoundRoute = {
	data: {
		meta: {
			...routeMeta('/404'),
			title: 'Page not found',
			robots: 'noindex, nofollow',
		},
	},
	loadComponent: () =>
		import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent),
};

/** Route metadata for a page: a clean title and description, with its own preview image. */
const page = (path: string, title: string, description: string, slug?: string) => ({
	slug,
	meta: { ...routeMeta(path), title, description },
});

/** Businesses share the preview image of the Business category until they have their own. */
const businessPage = (path: string, title: string, description: string, slug?: string) => {
	const data = page(path, title, description, slug);

	return { ...data, meta: { ...data.meta, image: routeMeta('/categories/business').image } };
};

export const routes: Routes = [
	{
		path: '',
		pathMatch: 'full',
		data: {
			meta: {
				...routeMeta('/'),
				titleSuffix: '',
			},
		},
		loadComponent: () =>
			import('./pages/landing/landing.component').then((m) => m.LandingComponent),
	},

	{
		path: 'categories',
		pathMatch: 'full',
		data: page(
			'/categories',
			'Categories',
			'Browse apps and teachers by school subject or field of work.',
		),
		loadComponent: () =>
			import('./pages/categories/categories.component').then((m) => m.CategoriesComponent),
	},
	// One prerendered page per category.
	...categories.map((category) => ({
		path: `categories/${category.slug}`,
		data: page(
			`/categories/${category.slug}`,
			category.name,
			`${category.tagline} Apps, teachers and ranking.`,
			category.slug,
		),
		loadComponent: () =>
			import('./pages/category/category.component').then((m) => m.CategoryComponent),
	})),

	{
		path: 'business',
		pathMatch: 'full',
		data: businessPage(
			'/business',
			'Businesses',
			'Businesses in Ukraine: which roles each one needs and what to learn for every role.',
		),
		loadComponent: () =>
			import('./pages/businesses/businesses.component').then((m) => m.BusinessesComponent),
	},
	// One prerendered page per business.
	...businesses.map((business) => ({
		path: `business/${business.slug}`,
		data: businessPage(
			`/business/${business.slug}`,
			business.name.en,
			`${business.tagline.en} Roles in the team and what to learn for each.`,
			business.slug,
		),
		loadComponent: () =>
			import('./pages/business/business.component').then((m) => m.BusinessComponent),
	})),

	{
		path: 'teachers',
		pathMatch: 'full',
		data: page('/teachers', 'Teachers', 'Browse teachers, mentors and coaches by subject.'),
		loadComponent: () =>
			import('./pages/teachers/teachers.component').then((m) => m.TeachersComponent),
	},
	{
		path: 'schools',
		pathMatch: 'full',
		data: page(
			'/schools',
			'Schools',
			'Explore schools on EduDB and see how students rank by points.',
		),
		loadComponent: () =>
			import('./pages/schools/schools.component').then((m) => m.SchoolsComponent),
	},
	{
		path: 'apps',
		pathMatch: 'full',
		data: page('/apps', 'Apps', 'Browse education apps for school subjects and for work.'),
		loadComponent: () => import('./pages/apps/apps.component').then((m) => m.AppsComponent),
	},
	...apps.map((app) => ({
		path: `apps/${app.slug}`,
		data: page(`/apps/${app.slug}`, app.name, app.tagline, app.slug),
		loadComponent: () =>
			import('./pages/app-detail/app-detail.component').then((m) => m.AppDetailComponent),
	})),

	{
		path: 'rankings',
		data: page(
			'/rankings',
			'Ranking',
			'The overall EduDB player ranking, plus the ranking of every category and app.',
		),
		loadComponent: () =>
			import('./pages/rankings/rankings.component').then((m) => m.RankingsComponent),
	},
	{
		path: 'ranking-rules',
		data: page(
			'/ranking-rules',
			'Ranking rules',
			'How EduDB compares learners across very different apps: app ratings, share of players and app size.',
		),
		loadComponent: () =>
			import('./pages/ranking-rules/ranking-rules.component').then(
				(m) => m.RankingRulesComponent,
			),
	},
	{
		path: 'admin/access',
		canActivate: [adminGuard],
		data: {
			meta: {
				...routeMeta('/admin/access'),
				title: 'Access',
				robots: 'noindex, nofollow',
			},
		},
		loadComponent: () =>
			import('./pages/admin-access/admin-access.component').then(
				(m) => m.AdminAccessComponent,
			),
	},
	{
		path: 'admin/schools',
		canActivate: [adminGuard],
		data: {
			meta: {
				...routeMeta('/admin/schools'),
				title: 'Manage schools',
				robots: 'noindex, nofollow',
			},
		},
		loadComponent: () =>
			import('./pages/admin-schools/admin-schools.component').then(
				(m) => m.AdminSchoolsComponent,
			),
	},
	{
		path: 'admin/universities',
		canActivate: [adminGuard],
		data: {
			meta: {
				...routeMeta('/admin/universities'),
				title: 'Manage universities',
				robots: 'noindex, nofollow',
			},
		},
		loadComponent: () =>
			import('./pages/admin-universities/admin-universities.component').then(
				(m) => m.AdminUniversitiesComponent,
			),
	},
	{
		path: 'admin/people',
		canActivate: [adminGuard],
		data: {
			meta: {
				...routeMeta('/admin/people'),
				title: 'App people',
				robots: 'noindex, nofollow',
			},
		},
		loadComponent: () =>
			import('./pages/admin-people/admin-people.component').then(
				(m) => m.AdminPeopleComponent,
			),
	},
	{
		// the messages of learners, for the people responsible for an app
		path: 'inbox',
		canActivate: [authGuard],
		data: {
			meta: { ...routeMeta('/inbox'), title: 'Inbox', robots: 'noindex, nofollow' },
		},
		loadComponent: () => import('./pages/inbox/inbox.component').then((m) => m.InboxComponent),
	},
	{
		// opened by the "Report or ask" link of an app, with the lesson in the query
		path: 'ask',
		data: {
			meta: {
				...routeMeta('/ask'),
				title: 'Report or ask',
				description: 'Write to the people who make an EduDB app.',
				robots: 'noindex, nofollow',
			},
		},
		loadComponent: () => import('./pages/ask/ask.component').then((m) => m.AskComponent),
	},
	{
		// the school director role: everything under /director
		path: 'director',
		canActivate: [directorGuard],
		data: {
			meta: {
				...routeMeta('/director'),
				title: 'Director dashboard',
				robots: 'noindex, nofollow',
			},
		},
		loadComponent: () =>
			import('./pages/director-dashboard/director-dashboard.component').then(
				(m) => m.DirectorDashboardComponent,
			),
	},
	{
		// the teacher role: everything under /teacher (the public list is /teachers)
		path: 'teacher',
		canActivate: [teacherGuard],
		data: {
			meta: {
				...routeMeta('/teacher'),
				title: 'Teacher dashboard',
				robots: 'noindex, nofollow',
			},
		},
		loadComponent: () =>
			import('./pages/teacher-dashboard/teacher-dashboard.component').then(
				(m) => m.TeacherDashboardComponent,
			),
	},
	// Founder chats: prerendered shells that stay out of search results and the sitemap (noindex).
	...INITIAL_AI_PROFILES.map(({ id, name }) => ({
		path: `chat/${id}`,
		data: {
			profileId: id,
			meta: {
				...routeMeta(`/chat/${id}`),
				title: `Chat with ${name}`,
				description: `Ask ${name}, an EduDB co-founder, about EduDB.`,
				robots: 'noindex, nofollow',
			},
		},
		loadComponent: () => import('./pages/chat/chat.component').then((m) => m.ChatComponent),
	})),
	{
		path: 'chat/:profileId',
		data: { meta: { ...routeMeta('/chat'), title: 'Chat', robots: 'noindex, nofollow' } },
		loadComponent: () => import('./pages/chat/chat.component').then((m) => m.ChatComponent),
	},
	{
		path: 'sign',
		canActivate: [guestGuard],
		data: {
			meta: {
				...routeMeta('/sign'),
				title: 'Sign in',
				description: 'Sign in to EduDB with your Google account.',
				robots: 'noindex, nofollow',
			},
		},
		loadComponent: () => import('./pages/sign/sign.component').then((m) => m.SignComponent),
	},
	{
		path: 'onboarding',
		canActivate: [authGuard, notOnboardedGuard],
		data: {
			meta: {
				...routeMeta('/onboarding'),
				title: 'Welcome',
				description: 'Tell us a bit about yourself.',
				robots: 'noindex, nofollow',
			},
		},
		loadComponent: () =>
			import('./pages/onboarding/onboarding.component').then((m) => m.OnboardingComponent),
	},
	{
		path: 'profile',
		canActivate: [authGuard, onboardedGuard],
		data: {
			meta: {
				...routeMeta('/profile'),
				title: 'Your profile',
				description: 'Your EduDB profile: account, points and ranking.',
				robots: 'noindex, nofollow',
			},
		},
		loadComponent: () =>
			import('./pages/profile/profile.component').then((m) => m.ProfileComponent),
	},

	// Prerendered to 404/index.html; the deploy workflow publishes it as 404.html for GitHub Pages.
	{ path: '404', ...notFoundRoute },
	// Unknown URLs reached inside the app (for example a broken link) show the same page.
	{ path: '**', ...notFoundRoute },
];
