import type { Teacher } from '../edudb/edudb.data';
import { todayIso } from '../profile/age';
import { levelsOf, type Group } from './group.models';

const inDays = (days: number) => {
	const date = new Date();

	date.setDate(date.getDate() + days);

	return todayIso(date);
};

/** Made-up groups of a sample teacher, for development only (`environment.samples`). */
export function sampleGroups(teacher: Teacher): Group[] {
	const category = teacher.categories[0] ?? '';
	const levels = levelsOf(category);
	const base = { teacherSlug: teacher.slug, ownerUid: teacher.uid, category, open: true };

	return [
		{
			...base,
			id: `${teacher.slug}-1`,
			title: teacher.topics[0],
			level: levels[0],
			format: 'online' as const,
			days: [1, 3],
			time: '17:00',
			duration: 60,
			startsOn: inDays(12),
			endsOn: inDays(140),
			seats: 8,
			taken: 5,
		},
		{
			...base,
			id: `${teacher.slug}-2`,
			title: teacher.topics[1],
			level: levels[1],
			format: 'place' as const,
			days: [2, 4],
			time: '18:30',
			duration: 90,
			startsOn: inDays(-30),
			endsOn: inDays(90),
			seats: 6,
			taken: 6,
		},
		{
			...base,
			id: `${teacher.slug}-3`,
			title: teacher.topics.at(-1) ?? '',
			level: levels.at(-1) ?? '',
			format: 'online' as const,
			days: [6],
			time: '11:00',
			duration: 90,
			startsOn: inDays(20),
			endsOn: inDays(150),
			seats: 10,
			taken: 2,
		},
	];
}
