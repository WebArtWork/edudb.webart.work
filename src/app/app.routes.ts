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
	ownerGuard,
	teacherGuard,
} from './feature/auth/auth.guard';
import type { PageSchema, PageWords, Words } from './feature/seo/page-meta.service';
import { INITIAL_AI_PROFILES } from './feature/chat/ai-profiles';
import { companyProfile } from './feature/company/company.data';

function routeMeta(path: string) {
	// the images of the categories are named after their first address
	const filename =
		path.replace(/^\/category\//, '/categories/').slice(1).replaceAll('/', '-') || 'home-learning';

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
const page = (
	path: string,
	title: Words[],
	description: Words[],
	slug?: string,
	schema?: PageSchema,
) => ({
	slug,
	schema,
	meta: routeMeta(path),
	words: { title, description } satisfies PageWords,
});

/** Businesses share the preview image of the Business category until they have their own. */
const businessPage = (...parts: Parameters<typeof page>) => {
	const data = page(...parts);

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
			[category.name, '.', category.tagline, 'Apps, teachers, the rating and the businesses that need this subject.'],
			category.slug,
			{ crumbs: [{ name: category.name, path: `/category/${category.slug}` }] },
		),
		loadComponent: () =>
			import('./pages/category/category.component').then((m) => m.CategoryComponent),
	})),

	// The list was at /business before; one business is still at /business/<slug>.
	{ path: 'business', pathMatch: 'full', redirectTo: '/businesses' },
	{
		path: 'businesses',
		pathMatch: 'full',
		data: page(
			'/businesses',
			['Businesses in Ukraine: roles, jobs and learning'],
			['Common businesses in Ukraine: the roles in each one, what to learn for every role, open jobs and students who are ready to work.'],
		),
		loadComponent: () =>
			import('./pages/businesses/businesses.component').then((m) => m.BusinessesComponent),
	},
	// One prerendered page per business.
	...businesses.map((business) => ({
		path: `business/${business.slug}`,
		data: businessPage(
			`/business/${business.slug}`,
			[business.name, ': roles, jobs and learning'],
			[business.tagline, 'Who the team needs, what to learn for each role, open jobs and teachers.'],
			business.slug,
			{
				crumbs: [
					{ name: 'Businesses', path: '/businesses' },
					{ name: business.name, path: `/business/${business.slug}` },
				],
			},
		),
		loadComponent: () =>
			import('./pages/business/business.component').then((m) => m.BusinessComponent),
	})),

	{
		path: 'teachers',
		pathMatch: 'full',
		data: page(
			'/teachers',
			['Teachers of Ukraine and group classes'],
			[
				'Teachers, mentors and coaches by subject and city: what they teach, their group classes, hours and levels.',
			],
		),
		loadComponent: () =>
			import('./pages/teachers/teachers.component').then((m) => m.TeachersComponent),
	},
	// One place by its fragment; without one it leads to the rankings, so it stays out of search results.
	...(
		[
			['schools', 'School'],
			['universities', 'University'],
			['academies', 'Academy'],
		] as const
	).map(([kind, title]) => ({
		path: kind,
		data: {
			kind,
			meta: {
				...routeMeta(`/${kind}`),
				robots: 'noindex, follow',
			},
			words: {
				title: [title],
				description: ['Schools, universities and academies of Ukraine and the results of their students.'],
			} satisfies PageWords,
		},
		loadComponent: () => import('./pages/place/place.component').then((m) => m.PlaceComponent),
	})),
	// one student by their id in the fragment; without one it leads to the rankings
	{
		path: 'students',
		data: {
			meta: {
				...routeMeta('/students'),
				robots: 'noindex, follow',
			},
			words: {
				title: ['Student'],
				description: ['The achievements of a student and their places in the rating.'],
			} satisfies PageWords,
		},
		loadComponent: () =>
			import('./pages/student/student.component').then((m) => m.StudentComponent),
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
			{
				crumbs: [
					{ name: 'Apps', path: '/apps' },
					{ name: app.name, path: `/apps/${app.slug}` },
				],
				app: { name: app.name, url: app.url },
			},
		),
		loadComponent: () =>
			import('./pages/app-detail/app-detail.component').then((m) => m.AppDetailComponent),
	})),

	{
		path: 'rankings',
		data: page(
			'/rankings',
			['Rankings of teachers, places to study and businesses'],
			['Compare teachers, schools, universities, academies, businesses and students of Ukraine, by subject and city.'],
		),
		loadComponent: () =>
			import('./pages/rankings/rankings.component').then((m) => m.RankingsComponent),
	},
	{
		path: 'cities',
		data: {
			// shares the preview image of the rankings
			meta: { ...routeMeta('/cities'), image: routeMeta('/rankings').image },
			words: {
				title: ['Cities and villages of Ukraine'],
				description: [
					'All the cities of Ukraine with more than 10,000 people, and the towns and villages of each one.',
				],
			} satisfies PageWords,
		},
		loadComponent: () =>
			import('./pages/cities/cities.component').then((m) => m.CitiesComponent),
	},
	{
		path: 'ranking-rules',
		data: page(
			'/ranking-rules',
			['How the rating is calculated'],
			[
				'How EduDB counts points and places, so results from very different apps can be compared fairly.',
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
				title: 'Manage teachers',
				robots: 'noindex, nofollow',
			},
		},
		loadComponent: () =>
			import('./pages/admin-access/admin-access.component').then(
				(m) => m.AdminAccessComponent,
			),
	},
	{
		path: 'admin/access/:slug',
		canActivate: [adminGuard],
		data: {
			meta: {
				...routeMeta('/admin/access'),
				title: 'Manage teachers',
				robots: 'noindex, nofollow',
			},
		},
		loadComponent: () =>
			import('./pages/admin-teacher/admin-teacher.component').then(
				(m) => m.AdminTeacherComponent,
			),
	},
	...(
		[
			['schools', 'Manage schools'],
			['universities', 'Manage universities'],
			['academies', 'Manage academies'],
		] as const
	).map(([kind, title]) => ({
		path: `admin/${kind}`,
		canActivate: [adminGuard],
		data: {
			kind,
			meta: { ...routeMeta(`/admin/${kind}`), title, robots: 'noindex, nofollow' },
		},
		loadComponent: () =>
			import('./pages/admin-places/admin-places.component').then((m) => m.AdminPlacesComponent),
	})),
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
		// the draft plan: nothing links here, and it stays out of search and the sitemap
		path: 'roadmap',
		data: {
			meta: {
				...routeMeta('/roadmap'),
				title: 'Roadmap',
				image: buildAbsoluteUrl(companyProfile.siteUrl, '/social/home-learning.jpg'),
				robots: 'noindex, nofollow',
			},
		},
		loadComponent: () => import('./pages/roadmap/roadmap.component').then((m) => m.RoadmapComponent),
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
	...(['admin/owners', 'admin/owners/:uid'] as const).map((path) => ({
		path,
		canActivate: [adminGuard],
		data: {
			meta: {
				...routeMeta('/admin/owners'),
				title: 'Business owners',
				robots: 'noindex, nofollow',
			},
		},
		loadComponent: () =>
			import('./pages/admin-owners/admin-owners.component').then(
				(m) => m.AdminOwnersComponent,
			),
	})),
	// the business owner role: everything under /owner
	...(
		[
			['owner', 'jobs', 'Your jobs'],
			['owner/students', 'students', 'Students for your business'],
		] as const
	).map(([path, section, title]) => ({
		path,
		canActivate: [ownerGuard],
		data: {
			section,
			meta: { ...routeMeta(`/${path}`), title, robots: 'noindex, nofollow' },
		},
		loadComponent: () =>
			import('./pages/owner-dashboard/owner-dashboard.component').then(
				(m) => m.OwnerDashboardComponent,
			),
	})),
	// the teacher role: everything under /teacher (the public list is /teachers)
	...(
		[
			['teacher', 'groups', 'Teacher dashboard'],
			['teacher/page', 'page', 'My page'],
		] as const
	).map(([path, section, title]) => ({
		path,
		canActivate: [teacherGuard],
		data: {
			section,
			meta: { ...routeMeta(`/${path}`), title, robots: 'noindex, nofollow' },
		},
		loadComponent: () =>
			import('./pages/teacher-dashboard/teacher-dashboard.component').then(
				(m) => m.TeacherDashboardComponent,
			),
	})),
	// Founder chats: prerendered shells that stay out of search results and the sitemap (noindex).
	...INITIAL_AI_PROFILES.map(({ id, name }) => ({
		path: `chat/${id}`,
		data: {
			profileId: id,
			meta: {
				...routeMeta(`/chat/${id}`),
				robots: 'noindex, nofollow',
			},
			words: {
				title: [{ ua: 'Чат:', en: 'Chat with' }, name],
				description: [
					{
						ua: 'Запитайте команду EduDB про платформу. У чаті',
						en: 'Ask the EduDB team about the platform. In the chat:',
					},
					name,
					'.',
				],
			} satisfies PageWords,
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
