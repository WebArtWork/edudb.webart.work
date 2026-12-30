import type { RequestStatus } from '../edudb/edudb.models';

/** From this age a person can be listed as available for work, and apply to a job. The rules check it too. */
export const WORK_AGE = 16;

/** A company of an approved business owner (Firestore: edudb_owners/{uid}). Everybody can read it. */
export interface Company {
	/** The owner. */
	uid: string;
	/** In the address of its page, `/business/<business>#<slug>`. Unique in its kind of business. */
	slug: string;
	name: string;
	/** The slug of a kind of business. */
	business: string;
	city: string;
	about: string;
}

/** A request to become a business owner (Firestore: edudb_ownerRequests/{uid}). */
export interface OwnerRequest extends Omit<Company, 'slug'> {
	displayName: string;
	email: string;
	status: RequestStatus;
}

/** A job (Firestore: edudb_jobs/{id}). Everybody can read it. */
export interface Job {
	id: string;
	ownerUid: string;
	/** The name of the company. */
	company: string;
	/** The slug of the company. */
	companySlug: string;
	business: string;
	/** The English name of a role of this business. */
	role: string;
	city: string;
	description: string;
	/** Free texts, for example "20 000 грн" and "сб, нд, 9:00-15:00". */
	pay: string;
	hours: string;
	/** Night, hazardous and other work that is not allowed under 18. */
	adult: boolean;
	open: boolean;
}

/** What the owner fills in. */
export type JobDraft = Pick<
	Job,
	'role' | 'city' | 'description' | 'pay' | 'hours' | 'adult' | 'open'
>;

/**
 * A student who is available for work (Firestore: edudb_candidates/{uid}; there is no document while they are
 * not). Everybody can read an adult; only owners and admins read a person of 16 or 17.
 */
export interface Candidate {
	uid: string;
	/** The first name and the first letter of the surname. */
	name: string;
	city: string;
	/** The slugs of the businesses they want to work in. */
	businesses: string[];
	/** In their own words, for the owners. */
	about: string;
	/** 18 or older. */
	adult: boolean;
}

export type CandidateDraft = Pick<Candidate, 'name' | 'city' | 'businesses' | 'about'>;

/**
 * A student and a job (Firestore: edudb_applications/{jobId}_{uid}): the student applied, or the owner sent a
 * proposal. Only the two of them and an admin read it. Each side shares a contact when they want to.
 */
export interface Application {
	jobId: string;
	ownerUid: string;
	uid: string;
	from: 'student' | 'owner';
	name: string;
	status: 'pending' | 'accepted' | 'declined';
	/** Empty while not shared. */
	studentContact: string;
	ownerContact: string;
}

/** An application with its job; `null` when the job was deleted. */
export interface MyApplication extends Application {
	job: Job | null;
}

/** Apps give virtual achievements, teachers theoretical ones, business owners practical ones. */
export type AwardKind = 'app' | 'teacher' | 'owner';

/** An achievement: a proved skill (Firestore: edudb_awards/{id}). It never changes the points. */
export interface Award {
	id: string;
	uid: string;
	kind: AwardKind;
	/** The teacher or the owner who gave it, or the slug of the app. */
	by: string;
	/** Apps and teachers: the slug of a category. Owners: the slug of a business. */
	skill: string;
}

export const awardKinds: Record<AwardKind, { label: string; icon: string }> = {
	app: { label: 'Virtual, from an app', icon: 'devices' },
	teacher: { label: 'Theoretical, from a teacher', icon: 'school' },
	owner: { label: 'Practical, from a business owner', icon: 'work' },
};

/** "Olena T." of "Olena Tkachenko". */
export function shortName(fullName: string): string {
	const [first = '', second = ''] = fullName.trim().split(/\s+/);

	return second ? `${first} ${second[0].toUpperCase()}.` : first;
}
