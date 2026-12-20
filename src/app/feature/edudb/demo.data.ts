import type { Teacher } from './edudb.data';
import type { School, Student, University } from './edudb.models';

/**
 * Sample teachers, schools and students for demo mode (`environment.demo`). The people are made up. Real
 * ones come from Firestore once demo mode is off.
 */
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
	.map((teacher) => ({ ...teacher, uid: `demo-${teacher.slug}` }))
	.sort((a, b) => a.name.localeCompare(b.name));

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

/** Stable sample students for a school: the same names and points on every build, best first. */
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

export const demoUniversities: University[] = [
	{ slug: 'knu-kyiv', name: 'Taras Shevchenko National University', city: 'Kyiv' },
	{ slug: 'lpnu-lviv', name: 'Lviv Polytechnic National University', city: 'Lviv' },
	{ slug: 'kpi-kyiv', name: 'Igor Sikorsky Kyiv Polytechnic Institute', city: 'Kyiv' },
	{ slug: 'onu-odesa', name: 'Odesa I. I. Mechnikov National University', city: 'Odesa' },
	{ slug: 'khnu-kharkiv', name: 'V. N. Karazin Kharkiv National University', city: 'Kharkiv' },
	{ slug: 'knpu-kamianets', name: 'Ivan Ohiienko Kamianets-Podilskyi National University', city: 'Kamianets-Podilskyi' },
].sort((a, b) => a.city.localeCompare(b.city) || a.name.localeCompare(b.name));
