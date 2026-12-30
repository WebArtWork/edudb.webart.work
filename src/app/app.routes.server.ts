import { RenderMode, ServerRoute } from '@angular/ssr';
import { INITIAL_AI_PROFILES } from './feature/chat/ai-profiles';

export const serverRoutes: ServerRoute[] = [
	// Account pages require a browser session. Public pages render their shell and head at build time.
	{
		path: 'admin/access',
		renderMode: RenderMode.Client,
	},
	{
		path: 'admin/access/:slug',
		renderMode: RenderMode.Client,
	},
	{
		path: 'admin/schools',
		renderMode: RenderMode.Client,
	},
	{
		path: 'admin/universities',
		renderMode: RenderMode.Client,
	},
	{
		path: 'admin/academies',
		renderMode: RenderMode.Client,
	},
	{
		path: 'admin/people',
		renderMode: RenderMode.Client,
	},
	{
		path: 'inbox',
		renderMode: RenderMode.Client,
	},
	{
		path: 'director',
		renderMode: RenderMode.Client,
	},
	{
		path: 'admin/owners',
		renderMode: RenderMode.Client,
	},
	{
		path: 'admin/owners/:uid',
		renderMode: RenderMode.Client,
	},
	{
		path: 'owner',
		renderMode: RenderMode.Client,
	},
	{
		path: 'owner/students',
		renderMode: RenderMode.Client,
	},
	{
		path: 'teacher',
		renderMode: RenderMode.Client,
	},
	{
		path: 'teacher/page',
		renderMode: RenderMode.Client,
	},
	// the founder chats are shells; the conversation itself needs a signed-in browser
	...INITIAL_AI_PROFILES.map<ServerRoute>(({ id }) => ({ path: `chat/${id}`, renderMode: RenderMode.Prerender })),
	{ path: 'chat/:profileId', renderMode: RenderMode.Client },
	{
		path: 'onboarding',
		renderMode: RenderMode.Client,
	},
	{
		path: 'profile',
		renderMode: RenderMode.Client,
	},
	{
		path: '**',
		renderMode: RenderMode.Prerender,
	},
];
