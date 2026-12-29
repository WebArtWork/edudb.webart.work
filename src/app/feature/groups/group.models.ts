import { categories } from '../edudb/edudb.data';

export type GroupFormat = 'online' | 'place';

/** A teacher's group class (Firestore: edudb_groups/{id}). Everybody can read it. */
export interface Group {
	id: string;
	teacherSlug: string;
	ownerUid: string;
	title: string;
	/** The slug of a category, or empty. */
	category: string;
	level: string;
	format: GroupFormat;
	/** 1 is Monday, 7 is Sunday. */
	days: number[];
	/** `HH:MM`, the time in Kyiv. */
	time: string;
	/** Minutes. */
	duration: number;
	/** The first and the last day, `YYYY-MM-DD`. */
	startsOn: string;
	endsOn: string;
	seats: number;
	/** The accepted students. */
	taken: number;
	/** The teacher takes new requests. */
	open: boolean;
}

/** What the teacher fills in. */
export type GroupDraft = Omit<Group, 'id' | 'teacherSlug' | 'ownerUid' | 'taken'>;

export type MemberStatus = 'pending' | 'accepted' | 'declined';

/** A request to join (Firestore: edudb_groupMembers/{groupId}_{uid}). Only the student and the teacher read it. */
export interface GroupMember {
	groupId: string;
	ownerUid: string;
	uid: string;
	name: string;
	status: MemberStatus;
}

/** The rules have the same list. */
export const levelNames: Record<string, string> = {
	beginner: 'Beginner',
	intermediate: 'Intermediate',
	advanced: 'Advanced',
	a1: 'A1',
	a2: 'A2',
	b1: 'B1',
	b2: 'B2',
	c1: 'C1',
	exam: 'НМТ preparation',
};

const LANGUAGES = ['english', 'german', 'french', 'spanish', 'polish'];

/** Languages have the European levels, school subjects also have groups for the exam. */
export function levelsOf(category: string): string[] {
	const levels = LANGUAGES.includes(category)
		? ['a1', 'a2', 'b1', 'b2', 'c1']
		: ['beginner', 'intermediate', 'advanced'];
	const school = categories.find(({ slug }) => slug === category)?.group === 'school';

	// Polish is not on the НМТ
	return school && category !== 'polish' ? [...levels, 'exam'] : levels;
}

/** `HH:MM` when a lesson ends. */
export function endTime({ time, duration }: Pick<Group, 'time' | 'duration'>): string {
	const [hours, minutes] = time.split(':').map(Number);
	const end = hours * 60 + minutes + duration;

	return [Math.floor(end / 60) % 24, end % 60]
		.map((part) => String(part).padStart(2, '0'))
		.join(':');
}
