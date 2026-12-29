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
import type { PageWords, Words } from './feature/seo/page-meta.service';
import { INITIAL_AI_PROFILES } from './feature/chat/ai-profiles';
import { companyProfile } from './feature/company/company.data';

function routeMeta(path: string) {
	// the images of the categories are named after their first address
	const filename =
		path.replace(/^\/category\//, '/categories/').slice(1).replaceAll('/', '-') || 'home';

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

/** Route metadata for a page: its title and description (see PageMetaService), with its own preview image. */
const page = (path: string, title: Words[], description: Words[], slug?: string) => ({
	slug,
	meta: routeMeta(path),
	words: { title, description } satisfies PageWords,
});

/** Businesses share the preview image of the Business category until they have their own. */
const businessPage = (path: string, title: Words[], description: Words[], slug?: string) => {
	const data = page(path, title, description, slug);

	return { ...data, meta: { ...data.meta, image: routeMeta('/category/business').image } };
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

	// The categories are listed on the landing page. Old links to their own page still work.
	{ path: 'categories', pathMatch: 'full', redirectTo: '/' },
	...categories.map(({ slug }) => ({
		path: `categories/${slug}`,
		pathMatch: 'full' as const,
		redirectTo: `/category/${slug}`,
	})),
	// One prerendered page per category.
	...categories.map((category) => ({
		path: `category/${category.slug}`,
		data: page(
			`/category/${category.slug}`,
			[category.name, ': apps and teachers'],
			[category.name, '.', category.tagline, 'Apps, teachers and the rating in one place.'],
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
			['Businesses in Ukraine: roles and learning'],
			['Businesses in Ukraine: which roles each one needs and what to learn for every role.'],
		),
		loadComponent: () =>
			import('./pages/businesses/businesses.component').then((m) => m.BusinessesComponent),
	},
	// One prerendered page per business.
	...businesses.map((business) => ({
		path: `business/${business.slug}`,
		data: businessPage(
			`/business/${business.slug}`,
			[business.name, ': roles and what to learn'],
			[business.tagline, 'Who the team needs from the first day and what to learn for each role.'],
			business.slug,
		),
		loadComponent: () =>
			import('./pages/business/business.component').then((m) => m.BusinessComponent),
	})),

	{
		path: 'teachers',
		pathMatch: 'full',
		data: page(
			'/teachers',
			['Teachers and group classes'],
			[
				'Teachers, mentors and coaches by subject and city: what they teach, their group classes, hours and levels.',
			],
		),
		loadComponent: () =>
			import('./pages/teachers/teachers.component').then((m) => m.TeachersComponent),
	},
	{
		path: 'schools',
		pathMatch: 'full',
		data: page(
			'/schools',
			['Schools of Ukraine and their rating'],
			['Schools on EduDB by city, their place in the rating and the points of their students.'],
		),
		loadComponent: () =>
			import('./pages/schools/schools.component').then((m) => m.SchoolsComponent),
	},
	{
		path: 'apps',
		pathMatch: 'full',
		data: page(
			'/apps',
			['Education apps for school and work'],
			[
				'Education apps for school subjects, the НМТ, hobbies and work: lessons, practice and questions.',
			],
		),
		loadComponent: () => import('./pages/apps/apps.component').then((m) => m.AppsComponent),
	},
	...apps.map((app) => ({
		path: `apps/${app.slug}`,
		data: page(
			`/apps/${app.slug}`,
			[app.name, ': education app'],
			[app.name, '.', app.tagline, app.desc],
			app.slug,
		),
		loadComponent: () =>
			import('./pages/app-detail/app-detail.component').then((m) => m.AppDetailComponent),
	})),

	{
		path: 'rankings',
		data: page(
			'/rankings',
			['Rating of teachers, schools and students'],
			['The rating of teachers, schools and students on EduDB, by city and category.'],
		),
		loadComponent: () =>
			import('./pages/rankings/rankings.component').then((m) => m.RankingsComponent),
	},
	{
		path: 'ranking-rules',
		data: page(
			'/ranking-rules',
			['How the rating is calculated'],
			[
				'How EduDB compares learners across very different apps: app ratings, share of players and app size.',
			],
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
