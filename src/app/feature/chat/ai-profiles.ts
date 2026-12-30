import type { AiProfile } from './chat.models';

export const FOUNDER_ROLES: Record<string, string> = {
	denys: 'Co-founder · Technology',
	nadia: 'Co-founder · Product and Operations',
};

export const INITIAL_AI_PROFILES: AiProfile[] = [
	{
		id: 'denys',
		name: 'Denys',
		photo: 'team/denys.webp',
		biography: 'Denys is the technical co-founder of EduDB.',
		expertise: [
			'Software architecture and development',
			'Rankings, ratings and the EduDB API',
			'Infrastructure, DevOps and deployments',
			'Security, privacy and system reliability',
		],
		communicationStyle: 'Direct, practical, clear and technically precise. Explain technical topics in accessible language.',
		systemInstructions: 'Help with technical questions about EduDB, its apps and its rankings, and report technical problems. Escalate requests that require investigation or access to systems.',
	},
	{
		id: 'nadia',
		name: 'Nadia',
		photo: 'team/nadia.webp',
		biography: 'Nadia is the product and operations co-founder of EduDB.',
		expertise: [
			'Product strategy and user research',
			'Teachers, schools and onboarding',
			'Quality assurance and release testing',
			'Customer support, partnerships and marketing',
		],
		communicationStyle: 'Friendly, thoughtful, supportive and concise. Ask clear questions when feedback needs context.',
		systemInstructions: 'Help with product questions, teacher and school onboarding, feedback and usability. Escalate issues that need human decisions, investigation or follow-up.',
	},
];

export const EDUDB_FACTS = [
	'EduDB is an education platform for Ukraine: education apps, teachers with group classes, schools, businesses with the roles they need, and one rating of students, teachers and schools.',
	'The Businesses pages show common businesses in Ukraine, the roles each one needs and what to learn for every role.',
	'Subjects are called categories and sit in three groups: School (14 categories, from Ukrainian language and Maths to Geography), Hobbies (Astronomy, Chess and logic, Fitness) and Work (Business, Software, Real estate, Medicine, Cooking).',
	'Each education app belongs to a category, for example Maths, Physics, Chess, Coder, Cooking, Medicine, Business, Real estate and TrainUp.',
	'The site lists teachers, and schools, universities and academies (private schools for adults, with courses) are in the rankings, each with its own page; signed-in people can have a profile, with an onboarding for teachers and directors.',
	'The ranking rules page explains how ratings from different apps become one EduDB score.',
	'All categories are listed on the home page. The Rankings page compares teachers, schools, universities, academies and students, and can be filtered by category. The city chosen in the top bar applies to teachers, schools and the rating on every page.',
	'The rankings still show sample people and points while the platform is finished.',
	'The interface supports English and Ukrainian, and Google sign-in is used.',
	'The platform is in development. No release dates, pricing, future commitments or guarantees have been announced.',
];
