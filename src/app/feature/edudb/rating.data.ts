import { demoSchools, demoStudents, demoTeacherCities, demoTeachers } from './demo.data';
import { categories } from './edudb.data';
import type { Student } from './edudb.models';

/** Who is compared on the rating page, in the order of its tabs. */
export const ratingKinds = ['teachers', 'schools', 'students'] as const;

export type RatingKind = (typeof ratingKinds)[number];

export interface RatingRow {
	id: string;
	name: string;
	/** Shown under the name: the subject or school, then the city. */
	details: string[];
	points: number;
	/** The page of the teacher or school. Students have none. */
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

export interface RatingPlace {
	/** 1 is the best in Ukraine. */
	country: number;
	/** 1 is the best in the city; 0 when the city is unknown. */
	city: number;
	cityName: string;
}

const places = new Map<RatingKind, Map<string, RatingPlace>>();

/** The place in the rating of all categories, the same as on the rating page. */
export function ratingPlace(kind: RatingKind, id: string): RatingPlace | undefined {
	let ofKind = places.get(kind);

	if (!ofKind) {
		const inCity = new Map<string, number>();

		ofKind = new Map();
		for (const [index, row] of ranked(kind, '').entries()) {
			const city = row.city ? (inCity.get(row.city) ?? 0) + 1 : 0;

			inCity.set(row.city, city);
			ofKind.set(row.id, { country: index + 1, city, cityName: row.city });
		}
		places.set(kind, ofKind);
	}

	return ofKind.get(id);
}

function ranked(kind: RatingKind, category: string): CityRow[] {
	return ratings[kind](category)
		.filter((row) => row.points > 0)
		.sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));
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
				points: teacher.categories
					.filter((slug) => !category || slug === category)
					.reduce((sum, slug) => sum + 300 + (seed(`${teacher.slug}:${slug}`) % 2700), 0),
				link: { path: '/teachers', fragment: teacher.slug },
			};
		}),
	/** A school's points are the points of all its students, as on the page of the school. */
	schools: (category) =>
		demoSchools.map((school) => ({
			id: school.slug,
			name: school.name,
			city: school.city,
			details: [school.city],
			points: demoStudents(school.slug).reduce(
				(sum, student) => sum + studentPoints(student, category),
				0,
			),
			link: { path: '/schools', fragment: school.slug },
		})),
	students: (category) =>
		demoSchools.flatMap((school) =>
			demoStudents(school.slug).map((student) => ({
				id: student.uid,
				name: student.displayName,
				city: school.city,
				details: [school.name, school.city],
				points: studentPoints(student, category),
			})),
		),
};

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
