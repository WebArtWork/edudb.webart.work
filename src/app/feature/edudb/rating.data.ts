import { demoPlaces, demoStudents, demoTeacherCities, demoTeachers } from './demo.data';
import { apps, categories } from './edudb.data';
import { placeKinds, type Place, type PlaceKind, type Student } from './edudb.models';

/** Who is compared on the rating page, in the order of its tabs. */
export const ratingKinds = ['teachers', ...placeKinds, 'students'] as const;

export type RatingKind = (typeof ratingKinds)[number];

export interface RatingRow {
	id: string;
	name: string;
	/** Shown under the name: the subject or school, then the city. */
	details: string[];
	points: number;
	/** Their page. */
	link?: { path: string; fragment: string };
}

export interface RatingFilter {
	/** One of `cities`; empty for all of them. */
	city?: string;
	/** A category slug; empty for all categories. */
	category?: string;
}

/**
 * Sample rating. The people, schools and points are made up and stable, so every build shows the same
 * tables. Real points will come from the apps later.
 */
export function buildRating(
	kind: RatingKind,
	{ city = '', category = '' }: RatingFilter = {},
	limit = 50,
): RatingRow[] {
	return ranked(kind, category)
		.filter((row) => !city || row.city === city)
		.slice(0, limit);
}

/** The best students of a teacher, by their points in the subjects of the teacher. Empty for an unknown teacher. */
export function topStudentsOfTeacher(slug: string, limit = 10): RatingRow[] {
	const teacher = demoTeachers.find((item) => item.slug === slug);

	if (!teacher) return [];

	return best(
		studentsOfTeacher(slug).map((student) => ({
			...studentRow(student),
			points: sumOf(teacher.categories, (category) => studentPoints(student, category)),
		})),
	).slice(0, limit);
}

/** The best students of one app: their points in its categories, shared between the apps of each category. */
export function buildAppRating(slug: string, city = '', limit = 10): RatingRow[] {
	const app = apps.find((item) => item.slug === slug);

	return best(
		allStudents
			.filter((student) => !city || student.place.city === city)
			.map((student) => ({
				...studentRow(student),
				points: sumOf(app?.categories ?? [], (category) => {
					const all = apps.filter((item) => item.categories.includes(category));
					const index = all.findIndex((item) => item.slug === slug);
					const points = studentPoints(student, category);
					// the difference of two rounded running totals, so nothing is lost to rounding
					const share = (count: number) => Math.round((points * count) / all.length);

					return share(index + 1) - share(index);
				}),
			})),
	).slice(0, limit);
}

/** A student of the sample rating, with where they study. */
export function studentOfRating(uid: string) {
	const student = allStudents.find((item) => item.uid === uid);

	return (
		student && {
			name: student.displayName,
			city: student.place.city,
			place: { kind: student.kind, slug: student.place.slug, name: student.place.name },
		}
	);
}

/** The points and the place of a student in every category, the best first. Empty for someone without points. */
export function studentResults(uid: string) {
	const student = allStudents.find((item) => item.uid === uid);

	return student
		? categories
				.map(({ slug, name }) => ({
					category: slug,
					name,
					points: studentPoints(student, slug),
					place: ratingPlace('students', uid, slug),
				}))
				.sort(
					(a, b) =>
						(a.place?.country ?? Infinity) - (b.place?.country ?? Infinity) ||
						b.points - a.points ||
						a.name.localeCompare(b.name),
				)
		: [];
}

export interface RatingPlace {
	/** 1 is the best in Ukraine. */
	country: number;
	/** 1 is the best in the city; 0 when the city is unknown. */
	city: number;
	cityName: string;
}

/** By kind and category. */
const places = new Map<string, Map<string, RatingPlace>>();

/** The place in the rating of a category, or of all of them, the same as on the rating page. */
export function ratingPlace(kind: RatingKind, id: string, category = ''): RatingPlace | undefined {
	const key = `${kind}:${category}`;
	let ofKind = places.get(key);

	if (!ofKind) {
		const inCity = new Map<string, number>();

		ofKind = new Map();
		for (const [index, row] of ranked(kind, category).entries()) {
			const city = row.city ? (inCity.get(row.city) ?? 0) + 1 : 0;

			inCity.set(row.city, city);
			ofKind.set(row.id, { country: index + 1, city, cityName: row.city });
		}
		places.set(key, ofKind);
	}

	return ofKind.get(id);
}

function ranked(kind: RatingKind, category: string): CityRow[] {
	return best(ratings[kind](category));
}

function best<Row extends RatingRow>(rows: Row[]): Row[] {
	return rows
		.filter((row) => row.points > 0)
		.sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));
}

function sumOf<Item>(items: Item[], points: (item: Item) => number): number {
	return items.reduce((sum, item) => sum + points(item), 0);
}

interface PlacedStudent extends Student {
	kind: PlaceKind;
	place: Place;
}

const allStudents: PlacedStudent[] = placeKinds.flatMap((kind) =>
	demoPlaces[kind].flatMap((place: Place) =>
		demoStudents(place.slug).map((student) => ({ ...student, kind, place })),
	),
);

/** The students of a teacher: a stable choice, the ones from the teacher's city first. */
function studentsOfTeacher(slug: string): PlacedStudent[] {
	const city = demoTeacherCities[slug] ?? '';
	const order = new Map(allStudents.map(({ uid }) => [uid, seed(`${slug}:${uid}`)]));

	return [...allStudents]
		.sort(
			(a, b) =>
				Number(b.place.city === city) - Number(a.place.city === city) ||
				order.get(a.uid)! - order.get(b.uid)!,
		)
		.slice(0, 16);
}

function studentRow(student: PlacedStudent): CityRow {
	return {
		id: student.uid,
		name: student.displayName,
		city: student.place.city,
		details: [student.place.name, student.place.city],
		points: student.points,
		link: { path: '/students', fragment: student.uid },
	};
}

type CityRow = RatingRow & { city: string };

const ratings: Record<RatingKind, (category: string) => CityRow[]> = {
	/** A teacher's points are the points of their students in the subjects they teach. */
	teachers: (category) =>
		demoTeachers.map((teacher) => {
			const city = demoTeacherCities[teacher.slug] ?? '';

			return {
				id: teacher.slug,
				name: teacher.name,
				city,
				details: [teacher.subject, city].filter(Boolean),
				points: sumOf(
					teacher.categories.filter((slug) => !category || slug === category),
					(slug) =>
						sumOf(studentsOfTeacher(teacher.slug), (student) =>
							studentPoints(student, slug),
						),
				),
				link: { path: '/teachers', fragment: teacher.slug },
			};
		}),
	schools: (category) => placeRows('schools', category),
	universities: (category) => placeRows('universities', category),
	academies: (category) => placeRows('academies', category),
	students: (category) =>
		allStudents.map((student) => ({
			...studentRow(student),
			points: studentPoints(student, category),
		})),
};

/** The points of a place are the points of all its students, as on its own page. */
function placeRows(kind: PlaceKind, category: string): CityRow[] {
	return demoPlaces[kind].map((place) => ({
		id: place.slug,
		name: place.name,
		city: place.city,
		details: [place.city],
		points: demoStudents(place.slug).reduce(
			(sum, student) => sum + studentPoints(student, category),
			0,
		),
		link: { path: `/${kind}`, fragment: place.slug },
	}));
}

/** The student's points in one category. The points of all categories add up to the student's total. */
function studentPoints(student: Student, category: string): number {
	if (!category) return student.points;

	const weights = categories.map(({ slug }) => {
		const hash = seed(`${student.uid}:${slug}`);

		return hash % 3 === 0 ? 0 : 1 + (hash % 9);
	});
	const total = weights.reduce((sum, weight) => sum + weight, 0);
	const index = categories.findIndex(({ slug }) => slug === category);

	if (index < 0 || !total) return 0;

	// the difference of two rounded running totals, so nothing is lost to rounding
	const before = weights.slice(0, index).reduce((sum, weight) => sum + weight, 0);
	const share = (weight: number) => Math.round((student.points * weight) / total);

	return share(before + weights[index]) - share(before);
}

function seed(value: string): number {
	return [...value].reduce((total, char) => (total * 131 + char.charCodeAt(0)) % 100003, 17);
}
