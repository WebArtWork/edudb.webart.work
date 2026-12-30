import { buildRating, studentOfRating, studentResults } from '../edudb/rating.data';
import type { Award, Candidate, Company, Job } from './work.models';

/** Made-up companies, jobs and students, for development only (`environment.samples`). */
export const sampleCompanies: Company[] = [
	[
		'Lamoka',
		'lamoka',
		'coffee-shop',
		'Kyiv',
		'Кав’ярня з власним обсмаженням. Навчаємо новачків із нуля.',
	],
	['Ранок', 'ranok', 'coffee-shop', 'Lviv', 'Сніданки й кава від сьомої ранку.'],
	['Теплий хліб', 'teplyi-khlib', 'bakery', 'Vinnytsia', 'Хліб на заквасці та випічка щодня.'],
	[
		'Піксель',
		'piksel',
		'software-company',
		'Kharkiv',
		'Робимо сайти й застосунки для малого бізнесу.',
	],
	['Садок', 'sadok', 'flower-shop', 'Odesa', 'Букети, вазони й оформлення подій.'],
].map(([name, slug, business, city, about]) => ({
	uid: `demo-${slug}`,
	name,
	slug,
	business,
	city,
	about,
}));

export function sampleJobs(business: string): Job[] {
	const jobs = [
		{
			slug: 'lamoka',
			role: 'Barista',
			description: 'Навчимо працювати з кавомашиною. Потрібна уважність до гостей.',
			pay: '120 грн за годину',
			hours: 'сб, нд, 9:00-15:00',
			adult: false,
		},
		{
			slug: 'ranok',
			role: 'Manager',
			description: 'Графік змін, замовлення продуктів, робота з командою.',
			pay: '28 000 грн на місяць',
			hours: 'пн-пт, 8:00-17:00',
			adult: true,
		},
	];

	return jobs.flatMap(({ slug, ...job }) =>
		sampleCompanies
			.filter((company) => company.slug === slug && company.business === business)
			.map((company) => ({
				...job,
				id: `demo-job-${slug}`,
				ownerUid: company.uid,
				company: company.name,
				companySlug: slug,
				business,
				city: company.city,
				open: true,
			})),
	);
}

/** The best students of the sample rating, as if they look for work in this business. */
export function sampleCandidates(
	business: string,
	categories: string[],
): (Candidate & { awards: Award[] })[] {
	return buildRating('students', {}, 3).map(({ id, name }, index) => {
		const { candidate, awards } = sampleStudent(id, name, studentOfRating(id)?.city ?? '');

		return {
			...candidate,
			businesses: [business],
			awards: [
				award(id, 'teacher', categories[index % categories.length]),
				...(index ? [] : awards.filter(({ kind }) => kind === 'owner')),
			],
		};
	});
}

/** The rest of the page of a sample student. */
export function sampleStudent(uid: string, name: string, city: string) {
	const [first, second] = studentResults(uid);

	return {
		candidate: {
			uid,
			name,
			city,
			businesses: ['coffee-shop', 'online-store'],
			about: 'Навчаюся і шукаю роботу на вихідні. Відповідаю швидко, люблю працювати з людьми.',
			adult: true,
		},
		awards: [
			{
				...award(uid, 'owner', 'coffee-shop'),
				giver: { name: 'Lamoka', path: '/business/coffee-shop', fragment: 'lamoka' },
			},
			{
				...award(uid, 'teacher', first.category),
				giver: { name: 'Olena Kovalenko', path: '/teachers', fragment: 'olena-kovalenko' },
			},
			award(uid, 'app', second.category),
		],
	};
}

function award(uid: string, kind: Award['kind'], skill: string): Award {
	return { id: `${uid}-${kind}-${skill}`, uid, kind, by: '', skill };
}
