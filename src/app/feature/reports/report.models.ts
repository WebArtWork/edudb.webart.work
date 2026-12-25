import type { Timestamp } from 'firebase/firestore';

export const REPORT_KINDS = ['mistake', 'unclear', 'question', 'idea'] as const;
export type ReportKind = (typeof REPORT_KINDS)[number];

export const REPORT_KIND_LABELS: Record<ReportKind, string> = {
	mistake: 'There is a mistake',
	unclear: 'Something is unclear',
	question: 'I have a question',
	idea: 'I have an idea',
};

/** `open` waits for a person, `answered` has an answer, `closed` needs nothing more. Writing again opens it. */
export type ReportStatus = 'open' | 'answered' | 'closed';

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
	open: 'Waiting for an answer',
	answered: 'Answered',
	closed: 'Closed',
};

export const REPORT_TEXT_LIMIT = 2000;

/** Where a message comes from. An app fills it in through the link to `/ask`. */
export interface ReportContext {
	kind: ReportKind;
	/** The language of the lesson. */
	lang: string;
	/** The page inside the app, for example `/theory/fractions`, or empty. */
	path: string;
	/** The lesson, or the text of the question. */
	title: string;
	/** The id of the question, or empty. */
	question: string;
}

/** A private message to the people of an app (Firestore: edudb_apps/{app}/reports/{id}). */
export interface Report extends ReportContext {
	id: string;
	app: string;
	uid: string;
	text: string;
	status: ReportStatus;
	createdAt: Timestamp | null;
	updatedAt: Timestamp | null;
}

/** Who writes: the learner, or a person responsible for the app. */
export type ReportWriter = 'learner' | 'person';

/** An answer, or something the learner added (edudb_apps/{app}/reports/{id}/messages/{id}). */
export interface ReportMessage {
	id: string;
	uid: string;
	from: ReportWriter;
	text: string;
	createdAt: Timestamp | null;
}

export const PERSON_ROLES = ['lead', 'lessons', 'technical'] as const;
export type PersonRole = (typeof PERSON_ROLES)[number];

export const PERSON_ROLE_LABELS: Record<PersonRole, string> = {
	lead: 'Lead',
	lessons: 'Lessons',
	technical: 'Technical',
};

/** Somebody responsible for an app (Firestore: edudb_apps/{app}/people/{uid}). */
export interface AppPerson {
	uid: string;
	name: string;
	photoUrl: string;
	role: PersonRole;
}

/** The same limits as the Firestore rules. A path that is not one inside the app is dropped. */
export function reportContext(params: { get(name: string): string | null }): ReportContext {
	const read = (name: string, max: number) => (params.get(name) ?? '').trim().slice(0, max);
	const kind = read('kind', 20) as ReportKind;
	const path = read('path', 300);

	return {
		kind: REPORT_KINDS.includes(kind) ? kind : 'mistake',
		lang: read('lang', 8),
		path: /^\/([A-Za-z0-9_-][A-Za-z0-9/_-]{0,199})?$/.test(path) ? path : '',
		title: read('title', 300),
		question: read('question', 120),
	};
}
