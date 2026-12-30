import type { Teacher } from './edudb.data';
import type { Academy, Place, PlaceKind, School, Student, University } from './edudb.models';

/**
 * Sample teachers, schools and students for demo mode (`environment.demo`). The people are made up. Real
 * ones come from Firestore once demo mode is off.
 */
/** The school of a teacher, in their own city. The others teach on their own. */
const demoTeacherSchools: Record<string, string | undefined> = {
	'olena-kovalenko': 'kyiv-gymnasium-12',
	'sophie-miller': 'kyiv-gymnasium-12',
	'andrii-melnyk': 'kharkiv-school-17',
	'iryna-shevchuk': 'lviv-school-5',
	'camille-laurent': 'odesa-lyceum-3',
	'oksana-petrenko': 'kamianets-lyceum-1',
};

export const demoTeachers: Teacher[] = (<Omit<Teacher, 'uid'>[]>[
	{
		slug: 'olena-kovalenko',
		name: 'Olena Kovalenko',
		role: 'Maths teacher, 12 years',
		subject: 'Maths',
		short: 'Calm, step-by-step НМТ maths preparation.',
		bio: 'Prepares students for the НМТ and for school olympiads. Lessons start from the gaps in the basics and move to exam-style problems.',
		topics: ['Algebra', 'Functions', 'Geometry', 'НМТ practice'],
		apps: ['maths'],
		categories: ['maths'],
		photoUrl: '',
	},
	{
		slug: 'andrii-melnyk',
		name: 'Andrii Melnyk',
		role: 'Physics teacher, 9 years',
		subject: 'Physics',
		short: 'Physics through experiments and problem solving.',
		bio: 'Explains mechanics, electricity and optics with simple experiments, then trains the problem types that appear on the exam.',
		topics: ['Mechanics', 'Electricity', 'Optics', 'НМТ practice'],
		apps: ['physics', 'mechanics'],
		categories: ['physics'],
		photoUrl: '',
	},
	{
		slug: 'iryna-shevchuk',
		name: 'Iryna Shevchuk',
		role: 'Ukrainian language and literature teacher',
		subject: 'Ukrainian language',
		short: 'Spelling, essays and literature for the НМТ.',
		bio: 'Works on spelling and punctuation rules, the structure of an essay and the school literature programme.',
		topics: ['Spelling', 'Syntax', 'Essays', 'Literature'],
		apps: [],
		categories: ['ukrainian', 'ukrainian-literature'],
		photoUrl: '',
	},
	{
		slug: 'sophie-miller',
		name: 'Sophie Miller',
		role: 'English teacher, CELTA',
		subject: 'English language',
		short: 'Speaking practice and exam preparation.',
		bio: 'Builds speaking confidence first, then grammar and vocabulary for school and the НМТ English test.',
		topics: ['Speaking', 'Grammar', 'Vocabulary', 'Exam preparation'],
		apps: [],
		categories: ['english'],
		photoUrl: '',
	},
	{
		slug: 'markus-weber',
		name: 'Markus Weber',
		role: 'German teacher',
		subject: 'German language',
		short: 'German from A1 to B2, with exam practice.',
		bio: 'Teaches German to school students and adults, with a focus on everyday speech and the written part of the exam.',
		topics: ['Grammar', 'Listening', 'Writing'],
		apps: [],
		categories: ['german'],
		photoUrl: '',
	},
	{
		slug: 'camille-laurent',
		name: 'Camille Laurent',
		role: 'French teacher',
		subject: 'French language',
		short: 'French pronunciation and grammar made simple.',
		bio: 'Helps beginners start speaking quickly and prepares upper grades for the exam.',
		topics: ['Pronunciation', 'Grammar', 'Reading'],
		apps: [],
		categories: ['french'],
		photoUrl: '',
	},
	{
		slug: 'marta-nowak',
		name: 'Marta Nowak',
		role: 'Polish teacher',
		subject: 'Polish language',
		short: 'Polish for study and work in Poland.',
		bio: 'Prepares students for study and work abroad, from the first words to certificate exams.',
		topics: ['Conversation', 'Grammar', 'Certificate exams'],
		apps: [],
		categories: ['polish'],
		photoUrl: '',
	},
	{
		slug: 'carlos-ruiz',
		name: 'Carlos Ruiz',
		role: 'Spanish teacher',
		subject: 'Spanish language',
		short: 'Spanish lessons built around real conversations.',
		bio: 'Teaches Spanish through dialogues and short readings, and prepares upper grades for the exam.',
		topics: ['Conversation', 'Grammar', 'Vocabulary'],
		apps: [],
		categories: ['spanish'],
		photoUrl: '',
	},
	{
		slug: 'taras-bondar',
		name: 'Taras Bondar',
		role: 'Informatics teacher and developer',
		subject: 'Informatics',
		short: 'Algorithms and programming from scratch.',
		bio: 'Teaches algorithms and first programs in Python, and helps with school informatics tasks.',
		topics: ['Algorithms', 'Python', 'Spreadsheets'],
		apps: ['coder'],
		categories: ['informatics', 'software'],
		photoUrl: '',
	},
	{
		slug: 'oksana-petrenko',
		name: 'Oksana Petrenko',
		role: 'Chemistry and biology teacher',
		subject: 'Chemistry',
		short: 'Chemistry and biology for the НМТ.',
		bio: 'Explains the exam topics with schemes and short tests, and works through mistakes after every lesson.',
		topics: ['Organic chemistry', 'Cell biology', 'Genetics'],
		apps: [],
		categories: ['chemistry', 'biology'],
		photoUrl: '',
	},
	{
		slug: 'bohdan-lysenko',
		name: 'Bohdan Lysenko',
		role: 'History and geography teacher',
		subject: 'History',
		short: 'History of Ukraine told as a connected story.',
		bio: 'Links dates, people and causes into one story, and trains the maps and source analysis used on the exam.',
		topics: ['History of Ukraine', 'World history', 'Geography'],
		apps: [],
		categories: ['history', 'geography'],
		photoUrl: '',
	},
	{
		slug: 'viktor-hrytsenko',
		name: 'Viktor Hrytsenko',
		role: 'Chess coach, candidate master',
		subject: 'Chess',
		short: 'Chess lessons for kids and adults.',
		bio: 'Coaches beginners and club players, from the rules to tactics, endgames and tournament play.',
		topics: ['Tactics', 'Endgames', 'Openings'],
		apps: ['chess'],
		categories: ['chess'],
		photoUrl: '',
	},
	{
		slug: 'dana-koval',
		name: 'Dana Koval',
		role: 'Fitness coach',
		subject: 'Fitness',
		short: 'Strength and mobility training plans.',
		bio: 'Builds simple training plans for beginners and tracks progress week by week.',
		topics: ['Strength', 'Mobility', 'Nutrition basics'],
		apps: ['trainup'],
		categories: ['fitness'],
		photoUrl: '',
	},
	{
		slug: 'ihor-savchenko',
		name: 'Ihor Savchenko',
		role: 'Business mentor',
		subject: 'Business',
		short: 'Startups, marketing and finance for beginners.',
		bio: 'Mentors first-time founders on strategy, marketing and basic finance.',
		topics: ['Strategy', 'Marketing', 'Finance'],
		apps: ['business'],
		categories: ['business'],
		photoUrl: '',
	},
])
	.map((teacher) => ({
		...teacher,
		uid: `demo-${teacher.slug}`,
		school: demoTeacherSchools[teacher.slug],
	}))
	.sort((a, b) => a.name.localeCompare(b.name));

/** The city of each sample teacher. Real teacher documents have no city yet. */
export const demoTeacherCities: Record<string, string> = {
	'olena-kovalenko': 'Kyiv',
	'andrii-melnyk': 'Kharkiv',
	'iryna-shevchuk': 'Lviv',
	'sophie-miller': 'Kyiv',
	'markus-weber': 'Lviv',
	'camille-laurent': 'Odesa',
	'marta-nowak': 'Lutsk',
	'carlos-ruiz': 'Odesa',
	'taras-bondar': 'Dnipro',
	'oksana-petrenko': 'Kamianets-Podilskyi',
	'bohdan-lysenko': 'Chernivtsi',
	'viktor-hrytsenko': 'Lviv',
	'dana-koval': 'Vinnytsia',
	'ihor-savchenko': 'Kyiv',
};

export const demoSchools: School[] = [
	{
		slug: 'kamianets-lyceum-1',
		name: 'Lyceum No. 1',
		city: 'Kamianets-Podilskyi',
		description: 'A city lyceum with strong maths and natural science classes.',
	},
	{
		slug: 'kyiv-gymnasium-12',
		name: 'Gymnasium No. 12',
		city: 'Kyiv',
		description: 'A gymnasium with an advanced languages programme.',
	},
	{
		slug: 'lviv-school-5',
		name: 'School No. 5',
		city: 'Lviv',
		description: 'A school with a chess club and an informatics lab.',
	},
	{
		slug: 'odesa-lyceum-3',
		name: 'Lyceum No. 3',
		city: 'Odesa',
		description: 'A lyceum that prepares students for the НМТ.',
	},
	{
		slug: 'kharkiv-school-17',
		name: 'School No. 17',
		city: 'Kharkiv',
		description: 'A school with physics and robotics classes.',
	},
].sort((a, b) => a.city.localeCompare(b.city) || a.name.localeCompare(b.name));

const byCity = <T extends Place>(list: T[]): T[] =>
	list.sort((a, b) => a.city.localeCompare(b.city) || a.name.localeCompare(b.name));

const demoUniversities: University[] = byCity([
	{
		slug: 'kyiv-technical-university',
		name: 'Technical University',
		city: 'Kyiv',
		description: 'Engineering, software and applied physics.',
	},
	{
		slug: 'lviv-medical-university',
		name: 'Medical University',
		city: 'Lviv',
		description: 'Medicine, pharmacy and biology.',
	},
	{
		slug: 'kharkiv-economics-university',
		name: 'University of Economics',
		city: 'Kharkiv',
		description: 'Business, finance and management.',
	},
	{
		slug: 'kamianets-pedagogical-university',
		name: 'Pedagogical University',
		city: 'Kamianets-Podilskyi',
		description: 'Trains teachers of languages, history and natural sciences.',
	},
]);

const demoAcademies: Academy[] = byCity([
	{
		slug: 'lviv-it-academy',
		name: 'IT Academy',
		city: 'Lviv',
		description: 'Evening courses for adults who want to work in software.',
		courses: [
			{
				name: 'Web development from zero',
				category: 'software',
				level: 'beginner',
				weeks: 16,
				price: 18000,
				description: 'Pages, styles and programs, with a project of your own at the end.',
			},
			{
				name: 'Automated testing',
				category: 'software',
				level: 'intermediate',
				weeks: 8,
				price: 9500,
				description: 'For people who already write simple programs.',
			},
		],
	},
	{
		slug: 'kyiv-culinary-academy',
		name: 'Culinary Academy',
		city: 'Kyiv',
		description: 'Practical courses for cooks and for people who cook at home.',
		courses: [
			{
				name: 'Cook: the first profession',
				category: 'cooking',
				level: 'beginner',
				weeks: 12,
				price: 21000,
				description: 'Knife skills, soups, sauces and work in a real kitchen.',
			},
			{
				name: 'Own café: first steps',
				category: 'business',
				level: 'beginner',
				weeks: 4,
				price: 0,
				description: 'Costs, menu, suppliers and the first month of work.',
			},
		],
	},
	{
		slug: 'odesa-language-academy',
		name: 'Language Academy',
		city: 'Odesa',
		description: 'Languages for work, moving and travel.',
		courses: [
			{
				name: 'English for work',
				category: 'english',
				level: 'b1',
				weeks: 12,
				price: 7800,
				description: 'Letters, meetings and interviews.',
			},
			{
				name: 'German from zero',
				category: 'german',
				level: 'a1',
				weeks: 14,
				price: 8400,
				description: 'The first level, with a test at the end.',
			},
		],
	},
	{
		slug: 'dnipro-business-academy',
		name: 'Business Academy',
		city: 'Dnipro',
		description: 'Short courses for owners of small businesses.',
		courses: [
			{
				name: 'Marketing for a small business',
				category: 'business',
				level: 'beginner',
				weeks: 6,
				price: 5200,
				description: 'Customers, advertising and prices.',
			},
		],
	},
]);

export const demoPlaces = {
	schools: demoSchools,
	universities: demoUniversities,
	academies: demoAcademies,
} satisfies Record<PlaceKind, Place[]>;

const studentNames = [
	'Nova K.',
	'Mathfox',
	'Bytebea',
	'Quiet Rook',
	'Ivan S.',
	'Pixelpine',
	'Lena T.',
	'Orbit77',
	'Marta C.',
	'Tomek',
	'Ada W.',
	'Greenfern',
	'Kuro',
	'Hana B.',
	'Milo R.',
	'Zoya',
];

function seed(value: string): number {
	return [...value].reduce((total, char) => (total * 131 + char.charCodeAt(0)) % 100003, 17);
}

/** Sample students of a teacher, best first. Their points add up to the points of the teacher in the rankings. */
export function demoTeacherStudents(slug: string, points: number): Student[] {
	const start = seed(slug) % studentNames.length;
	const count = 9 + (seed(`${slug}:students`) % 6);
	const weights = Array.from({ length: count }, (_, index) => 3 + (seed(`${slug}:${index}`) % 10));
	const total = weights.reduce((sum, weight) => sum + weight, 0);
	let before = 0;

	return weights
		.map((weight, index) => {
			// the difference of two rounded running totals, so nothing is lost to rounding
			const from = Math.round((points * before) / total);

			before += weight;

			return {
				uid: `demo-${slug}-${index}`,
				displayName: studentNames[(start + index) % studentNames.length],
				photoUrl: '',
				schoolSlug: '',
				points: Math.round((points * before) / total) - from,
			};
		})
		.sort((a, b) => b.points - a.points || a.displayName.localeCompare(b.displayName));
}

/** Stable sample students for a school, university or academy: the same names and points on every build, best first. */
export function demoStudents(slug: string): Student[] {
	const start = seed(slug) % studentNames.length;

	return Array.from({ length: 8 }, (_, index) => {
		const name = studentNames[(start + index) % studentNames.length];

		return {
			uid: `demo-${slug}-${index}`,
			displayName: name,
			photoUrl: '',
			schoolSlug: slug,
			points: 200 + (seed(`${slug}:${name}`) % 1800),
		};
	}).sort((a, b) => b.points - a.points || a.displayName.localeCompare(b.displayName));
}
