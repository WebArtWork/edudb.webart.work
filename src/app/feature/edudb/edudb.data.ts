export type CategoryGroup = 'school' | 'hobbies' | 'work';

/** A teacher document (Firestore: edudb_teachers/{slug}). */
export interface Teacher {
	slug: string;
	uid: string;
	name: string;
	role: string;
	subject: string;
	short: string;
	bio: string;
	topics: string[];
	apps: string[];
	categories: string[];
	photoUrl: string;
	/** The slug of the school they work at. Missing when they teach on their own. */
	school?: string;
}

export interface EduApp {
	slug: string;
	name: string;
	url: string;
	tagline: string;
	desc: string;
	price: string;
	platforms: string;
	features: string[];
	categories: string[];
}

export interface Category {
	slug: string;
	name: string;
	group: CategoryGroup;
	tagline: string;
	desc: string;
}

/** Ordered by how complete each app is: the most complete first. */
export const apps: EduApp[] = [
	{
		slug: 'chess',
		name: 'Chess',
		url: 'https://chess.webart.work',
		tagline: 'Practice chess by comparing promising moves.',
		categories: ['chess'],
		desc: 'Before you move, name the few strong options in the position. The exercises train that habit.',
		price: 'Free',
		platforms: 'Web, Android',
		features: [
			'Candidate move exercises',
			'Position-based practice',
			'Habit-building drills',
			'Android app',
		],
	},
	{
		slug: 'coder',
		name: 'Coder',
		url: 'https://coder.webart.work',
		tagline: 'Software architecture in 12 lessons.',
		categories: ['software'],
		desc: 'Twelve focused lessons on requirements, project structure, module boundaries, dependencies and more. For developers who want to design software as well as write it.',
		price: 'Free',
		platforms: 'Web, Android',
		features: [
			'12 focused lessons',
			'Requirements and structure',
			'Module boundaries',
			'Dependency management',
		],
	},
	{
		slug: 'maths',
		name: 'Maths',
		url: 'https://maths.webart.work',
		tagline: 'Maths theories, practice that follows your rating, and timed races.',
		categories: ['maths'],
		desc: 'Short and full theories for the school programme and the national exam, practice that matches your level, timed races, classes with a teacher and a 3D world where every theory has its own room.',
		price: 'Free',
		platforms: 'Web',
		features: [
			'Theories for school and the national exam',
			'Practice that follows your rating',
			'Timed races and tournaments',
			'Classes with a teacher',
			'A 3D world of maths rooms',
		],
	},
	{
		slug: 'business',
		name: 'Business',
		url: 'https://business.webart.work',
		tagline: 'Explore lessons on strategy, finance and marketing.',
		categories: ['business'],
		desc: 'A learning platform for strategy, startups, marketing, finance, operations, leadership and decision making. Each theory is a short, structured lesson you can apply at work.',
		price: 'Free',
		platforms: 'Web',
		features: [
			'Strategy and startups',
			'Marketing and finance',
			'Operations and leadership',
			'Decision making frameworks',
		],
	},
	{
		slug: 'physics',
		name: 'Physics',
		url: 'https://physics.webart.work',
		tagline: 'Study physics from the basics and review before exams.',
		categories: ['physics'],
		desc: '171 physics lessons, short and full, from motion to the atom. The 30 main lessons have 240 practice questions, many of them problems with numbers. The lessons are drafts until a teacher has checked them.',
		price: 'Free',
		platforms: 'Web',
		features: [
			'171 lessons and 240 questions',
			'Short and full versions of every lesson',
			'Practice that follows your rating',
			'A 3D world to walk through',
		],
	},
	{
		slug: 'mechanics',
		name: 'Mechanics',
		url: 'https://mechanics.webart.work',
		tagline: '100 theories of mechanics in 12 topics.',
		categories: ['physics'],
		desc: 'Forces and statics, friction, motion, energy, rotation and more. A reference and study site for the theory of mechanics.',
		price: 'Free',
		platforms: 'Web',
		features: [
			'100 theories',
			'12 topics',
			'From statics to rotation',
			'Clear, structured pages',
		],
	},
	{
		slug: 'biology',
		name: 'Biology',
		url: 'https://biology.webart.work',
		tagline: 'Biology lessons and practice for school.',
		categories: ['biology'],
		desc: 'From cells and genetics to the human body and ecology. Each lesson has a short and a full version and its own practice questions. The lessons are drafts until a teacher has checked them.',
		price: 'Free',
		platforms: 'Web',
		features: [
			'30 lessons and 240 questions',
			'Short and full versions of every lesson',
			'Practice that follows your rating',
			'A 3D world to walk through',
		],
	},
	{
		slug: 'history',
		name: 'History',
		url: 'https://history.webart.work',
		tagline: 'History of Ukraine for school and the national exam.',
		categories: ['history'],
		desc: 'From ancient times and Kyivan Rus to independent Ukraine. Each lesson has a short and a full version and its own practice questions. The lessons are drafts until a teacher has checked them.',
		price: 'Free',
		platforms: 'Web',
		features: [
			'30 lessons and 240 questions',
			'Short and full versions of every lesson',
			'Practice that follows your rating',
			'A 3D world to walk through',
		],
	},
	{
		slug: 'ukrainian',
		name: 'Ukrainian language',
		url: 'https://ukrainian.webart.work',
		tagline: 'Ukrainian spelling, grammar and punctuation.',
		categories: ['ukrainian'],
		desc: 'Sounds, stress, spelling, parts of speech and punctuation. Each lesson has a short and a full version and its own practice questions. The lessons are drafts until a teacher has checked them.',
		price: 'Free',
		platforms: 'Web',
		features: [
			'30 lessons and 240 questions',
			'Short and full versions of every lesson',
			'Practice that follows your rating',
			'A 3D world to walk through',
		],
	},
	{
		slug: 'ukrainian-literature',
		name: 'Ukrainian literature',
		url: 'https://ukrainian-literature.webart.work',
		tagline: 'Works and writers of the national exam programme.',
		categories: ['ukrainian-literature'],
		desc: 'From folklore and old texts to writers of the 20th century. Each lesson has a short and a full version and its own practice questions. The lessons are drafts until a teacher has checked them.',
		price: 'Free',
		platforms: 'Web',
		features: [
			'30 lessons and 240 questions',
			'Short and full versions of every lesson',
			'Practice that follows your rating',
			'A 3D world to walk through',
		],
	},
	{
		slug: 'geography',
		name: 'Geography',
		url: 'https://geography.webart.work',
		tagline: 'Maps, nature, countries and Ukraine.',
		categories: ['geography'],
		desc: 'Maps and scale, the nature of the Earth, continents, Ukraine and the economy. Each lesson has a short and a full version and its own practice questions. The lessons are drafts until a teacher has checked them.',
		price: 'Free',
		platforms: 'Web',
		features: [
			'30 lessons and 240 questions',
			'Short and full versions of every lesson',
			'Practice that follows your rating',
			'A 3D world to walk through',
		],
	},
	{
		slug: 'chemistry',
		name: 'Chemistry',
		url: 'https://chemistry.webart.work',
		tagline: 'Substances, reactions and problems with solutions.',
		categories: ['chemistry'],
		desc: 'Atoms and bonds, reactions, calculations, solutions and organic substances. Each lesson has a short and a full version and its own practice questions. The lessons are drafts until a teacher has checked them.',
		price: 'Free',
		platforms: 'Web',
		features: [
			'30 lessons and 240 questions',
			'Short and full versions of every lesson',
			'Practice that follows your rating',
			'A 3D world to walk through',
		],
	},
	{
		slug: 'astronomy',
		name: 'Astronomy',
		url: 'https://astronomy.webart.work',
		tagline: 'From the night sky to the Big Bang.',
		categories: ['astronomy'],
		desc: 'Astronomy for grade 11 of the Ukrainian school: the sky and time, planets, stars, galaxies and the Universe, with problems that get new numbers every time. The lessons are drafts until a teacher has checked them.',
		price: 'Free',
		platforms: 'Web',
		features: [
			'30 lessons and 240 questions',
			'Short and full versions of every lesson',
			'Endless problems on orbits, distances and telescopes',
			'Practice that follows your rating',
		],
	},
	{
		slug: 'music',
		name: 'Music',
		url: 'https://music.webart.work',
		tagline: 'From the first note to the opera.',
		categories: ['music'],
		desc: 'Music theory for beginners: notes, rhythm, keys, chords, forms, instruments and the history of Ukrainian and world music, with tasks for training your ear. The lessons are drafts until a teacher has checked them.',
		price: 'Free',
		platforms: 'Web',
		features: [
			'30 lessons and 240 questions',
			'Short and full versions of every lesson',
			'Listen and name intervals, chords, scales and rhythms',
			'Practice that follows your rating',
		],
	},
	{
		slug: 'english',
		name: 'English',
		url: 'https://english.webart.work',
		tagline: 'Grammar, words and reading, explained in Ukrainian.',
		categories: ['english'],
		desc: 'Grammar, words and reading for school and the НМТ, explained in Ukrainian. Texts with questions and gaps, and words that come back until you remember them. The lessons are drafts until a teacher has checked them.',
		price: 'Free',
		platforms: 'Web',
		features: [
			'30 lessons, 240 questions and 144 words',
			'Short and full versions of every lesson',
			'Reading tasks like in the НМТ',
			'Practice that follows your rating',
		],
	},
	{
		slug: 'german',
		name: 'German',
		url: 'https://german.webart.work',
		tagline: 'Grammar, words and reading, explained in Ukrainian.',
		categories: ['german'],
		desc: 'Grammar, words and reading for school and the НМТ, explained in Ukrainian. Texts with questions and gaps, and words that come back until you remember them. The lessons are drafts until a teacher has checked them.',
		price: 'Free',
		platforms: 'Web',
		features: [
			'30 lessons, 240 questions and 120 words',
			'Short and full versions of every lesson',
			'Reading tasks like in the НМТ',
			'Practice that follows your rating',
		],
	},
	{
		slug: 'french',
		name: 'French',
		url: 'https://french.webart.work',
		tagline: 'Grammar, words and reading, explained in Ukrainian.',
		categories: ['french'],
		desc: 'Grammar, words and reading for school and the НМТ, explained in Ukrainian. Texts with questions and gaps, and words that come back until you remember them. The lessons are drafts until a teacher has checked them.',
		price: 'Free',
		platforms: 'Web',
		features: [
			'30 lessons, 240 questions and 120 words',
			'Short and full versions of every lesson',
			'Reading tasks like in the НМТ',
			'Practice that follows your rating',
		],
	},
	{
		slug: 'spanish',
		name: 'Spanish',
		url: 'https://spanish.webart.work',
		tagline: 'Grammar, words and reading, explained in Ukrainian.',
		categories: ['spanish'],
		desc: 'Grammar, words and reading for school and the НМТ, explained in Ukrainian. Texts with questions and gaps, and words that come back until you remember them. The lessons are drafts until a teacher has checked them.',
		price: 'Free',
		platforms: 'Web',
		features: [
			'30 lessons, 240 questions and 120 words',
			'Short and full versions of every lesson',
			'Reading tasks like in the НМТ',
			'Practice that follows your rating',
		],
	},
	{
		slug: 'polish',
		name: 'Polish',
		url: 'https://polish.webart.work',
		tagline: 'Grammar, words and reading, explained in Ukrainian.',
		categories: ['polish'],
		desc: 'Spelling, grammar, words and reading for school, explained in Ukrainian. Texts with questions and gaps, and words that come back until you remember them. The lessons are drafts until a teacher has checked them.',
		price: 'Free',
		platforms: 'Web',
		features: [
			'30 lessons, 240 questions and 120 words',
			'Short and full versions of every lesson',
			'Lessons that show where Ukrainian misleads you',
			'Practice that follows your rating',
		],
	},
	{
		slug: 'informatics',
		name: 'Informatics',
		url: 'https://informatics.webart.work',
		tagline: 'Computers, data, spreadsheets and first programs in Python.',
		categories: ['informatics'],
		desc: 'Computers and networks, safety, spreadsheets, algorithms and programs in Python. Each lesson has a short and a full version and its own practice questions. The lessons are drafts until a teacher has checked them.',
		price: 'Free',
		platforms: 'Web',
		features: [
			'30 lessons and 240 questions',
			'Short and full versions of every lesson',
			'Practice that follows your rating',
			'A 3D world to walk through',
		],
	},
	{
		slug: 'trainup',
		name: 'TrainUp',
		url: 'https://trainup.work',
		tagline: 'Visual workout planning that adapts to you.',
		categories: ['fitness'],
		desc: 'Choose a goal, describe your level, equipment, space and schedule, and TrainUp builds an achievable program with exercise images and tap-based controls. No prompts needed.',
		price: 'Free',
		platforms: 'Web, mobile-first',
		features: [
			'Goal-based programs',
			'Exercise images',
			'Progress tracking',
			'Adapts each workout',
		],
	},
	{
		slug: 'cooking',
		name: 'Cooking',
		url: 'https://cooking.webart.work',
		tagline: 'Cooking lessons for everyday meals.',
		categories: ['cooking'],
		desc: 'Clear lessons on the techniques behind good food, starting with the basics and building toward everyday cooking.',
		price: 'Free',
		platforms: 'Web',
		features: [
			'Step by step lessons',
			'Core techniques',
			'Everyday recipes',
			'Prerendered, fast pages',
		],
	},
	{
		slug: 'medicine',
		name: 'Medicine',
		url: 'https://medicine.webart.work',
		tagline: 'The human body, diseases and first aid, from the start.',
		categories: ['medicine'],
		desc: 'The human body, infections, tests, clinical thinking and first aid, explained in Ukrainian and English. For students who think about a medical profession. The lessons are drafts until a doctor has checked them, and they do not replace medical advice.',
		price: 'Free',
		platforms: 'Web',
		features: [
			'30 lessons and 240 questions',
			'Short and full versions of every lesson',
			'First aid by the official Ukrainian order',
			'Practice that follows your rating',
		],
	},
	{
		slug: 'realestate',
		name: 'Real Estate',
		url: 'https://realestate.webart.work',
		tagline: 'Read about buying, selling and managing property.',
		categories: ['real-estate'],
		desc: '283 lessons on property: how it is bought and sold, valued, managed, built and marketed. Every lesson has a short and a full version with its sources.',
		price: 'Free',
		platforms: 'Web',
		features: [
			'283 lessons in 12 topics',
			'Short and full versions of every lesson',
			'Search by title and topic',
			'Links to the sources of every lesson',
		],
	},
];

const categoryList = [
	{
		slug: 'ukrainian',
		name: 'Ukrainian language',
		group: 'school',
		tagline: 'Grammar, spelling and writing in Ukrainian.',
		desc: 'Ukrainian grammar and writing practice for school and the national exam.',
	},
	{
		slug: 'ukrainian-literature',
		name: 'Ukrainian literature',
		group: 'school',
		tagline: 'Authors, works and essay writing.',
		desc: 'Ukrainian writers and texts for school and the national exam, with help on analysis and essays.',
	},
	{
		slug: 'english',
		name: 'English language',
		group: 'school',
		tagline: 'Grammar, vocabulary and speaking in English.',
		desc: 'English lessons from school basics to fluent speaking and exams.',
	},
	{
		slug: 'german',
		name: 'German language',
		group: 'school',
		tagline: 'Grammar, vocabulary and speaking in German.',
		desc: 'German lessons from school basics to fluent speaking and exams.',
	},
	{
		slug: 'french',
		name: 'French language',
		group: 'school',
		tagline: 'Grammar, vocabulary and speaking in French.',
		desc: 'French lessons from school basics to fluent speaking and exams.',
	},
	{
		slug: 'spanish',
		name: 'Spanish language',
		group: 'school',
		tagline: 'Grammar, vocabulary and speaking in Spanish.',
		desc: 'Spanish lessons from school basics to fluent speaking and exams.',
	},
	{
		slug: 'polish',
		name: 'Polish language',
		group: 'school',
		tagline: 'Grammar, vocabulary and speaking in Polish.',
		desc: 'Polish lessons for study, work and life in Poland, from the basics to fluent speaking.',
	},
	{
		slug: 'maths',
		name: 'Maths',
		group: 'school',
		tagline: 'Algebra, geometry and exam preparation.',
		desc: 'Practice algebra and geometry or prepare for an exam with a teacher.',
	},
	{
		slug: 'informatics',
		name: 'Informatics',
		group: 'school',
		tagline: 'Computers, algorithms and programming.',
		desc: 'School informatics from data and algorithms to first programs, with a teacher for the hard topics.',
	},
	{
		slug: 'physics',
		name: 'Physics',
		group: 'school',
		tagline: 'Physics and mechanics, from basics to theory.',
		desc: 'Lessons and theory sites for physics and mechanics, plus a teacher for the hard topics.',
	},
	{
		slug: 'chemistry',
		name: 'Chemistry',
		group: 'school',
		tagline: 'Elements, reactions and the lab.',
		desc: 'School chemistry from the periodic table to reactions and exam problems.',
	},
	{
		slug: 'biology',
		name: 'Biology',
		group: 'school',
		tagline: 'Life, the body and the environment.',
		desc: 'Core biology for school and exams.',
	},
	{
		slug: 'astronomy',
		name: 'Astronomy',
		group: 'hobbies',
		tagline: 'Stars, planets and the universe.',
		desc: 'How the sky, the solar system and the universe work.',
	},
	{
		slug: 'history',
		name: 'History',
		group: 'school',
		tagline: 'Ukrainian and world history.',
		desc: 'Key events, dates and causes in Ukrainian and world history.',
	},
	{
		slug: 'geography',
		name: 'Geography',
		group: 'school',
		tagline: 'Countries, maps and the planet.',
		desc: 'Physical and economic geography of Ukraine and the world.',
	},
	{
		slug: 'chess',
		name: 'Chess and logic',
		group: 'hobbies',
		tagline: 'Compare possible moves before you play.',
		desc: 'Chess exercises that train you to check your options before you decide.',
	},
	{
		slug: 'business',
		name: 'Business',
		group: 'work',
		tagline: 'Strategy, marketing, finance and leadership.',
		desc: 'Frameworks and theories you can use at work or when starting your own company.',
	},
	{
		slug: 'software',
		name: 'Software',
		group: 'work',
		tagline: 'Design and build software.',
		desc: 'Architecture and engineering lessons for developers and career changers.',
	},
	{
		slug: 'real-estate',
		name: 'Real estate',
		group: 'work',
		tagline: 'Buying, selling and managing property.',
		desc: 'How the property market works, for agents, investors and owners.',
	},
	{
		slug: 'medicine',
		name: 'Medicine',
		group: 'work',
		tagline: 'Medical knowledge for study and practice.',
		desc: 'Learning for students and people working in health.',
	},
	{
		slug: 'cooking',
		name: 'Cooking',
		group: 'work',
		tagline: 'Techniques for home and professional kitchens.',
		desc: 'Lessons that start from the basics and build kitchen skill.',
	},
	{
		slug: 'fitness',
		name: 'Fitness',
		group: 'hobbies',
		tagline: 'Training plans and healthy habits.',
		desc: 'Workout planning for people and for those who coach them.',
	},
	{
		slug: 'music',
		name: 'Music',
		group: 'hobbies',
		tagline: 'Notes, rhythm, harmony and a trained ear.',
		desc: 'How music is written and built, and how to hear it: theory, instruments and the history of music.',
	},
] as const satisfies readonly Category[];

/** The slug of a category that exists: a wrong slug in static data fails the build. */
export type CategorySlug = (typeof categoryList)[number]['slug'];

export const categories: readonly Category[] = categoryList;

export const categoryGroups: Record<CategoryGroup, string> = {
	school: 'School lessons',
	hobbies: 'Hobbies',
	work: 'Work and professions',
};
