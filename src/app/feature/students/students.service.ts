import { inject, Service } from '@angular/core';
import { environment } from '../../../environments/environment';
import { AuthService } from '../auth/auth.service';
import type { PlaceKind, Student } from '../edudb/edudb.models';
import { studentOfRating } from '../edudb/rating.data';
import { FirebaseService } from '../firebase/firebase.service';
import { SchoolsService } from '../schools/schools.service';
import { TeachersService } from '../teachers/teachers.service';
import { AwardsService } from '../work/awards.service';
import { shortName, type Award, type Candidate, type Company } from '../work/work.models';
import { sampleStudent } from '../work/work.sample';

/** An achievement with who gave it, when that is known. */
export interface GivenAward extends Award {
	giver?: { name: string; path: string; fragment?: string };
}

/** What the public page of a student shows. */
export interface StudentProfile {
	uid: string;
	/** The first name and the first letter of the surname. */
	name: string;
	photoUrl: string;
	city: string;
	/** Without a `slug` while its page shows the sample places. */
	place?: { kind: PlaceKind; slug: string; name: string };
	/** `null` when they are not available for work, or the visitor may not see it (see the rules). */
	candidate: Candidate | null;
	awards: GivenAward[];
}

/** The public pages of students. */
@Service()
export class StudentsService {
	private readonly _auth = inject(AuthService);
	private readonly _awards = inject(AwardsService);
	private readonly _firebase = inject(FirebaseService);
	private readonly _schools = inject(SchoolsService);
	private readonly _teachers = inject(TeachersService);

	/** `null` when there is no public page for this person. */
	async load(uid: string): Promise<StudentProfile | null> {
		const known = environment.demo ? studentOfRating(uid) : undefined;

		if (known)
			return {
				uid,
				name: known.name,
				photoUrl: '',
				city: known.city,
				place: known.place,
				...(environment.samples
					? sampleStudent(uid, known.name, known.city)
					: { candidate: null, awards: [] }),
			};

		// the rules show a person of 16 or 17 to signed-in owners only
		await this._auth.whenReady();

		const db = await this._firebase.firestore();

		if (!db) throw new Error('No connection.');

		const { doc, getDoc } = await import('firebase/firestore/lite');
		const [student, candidate, awards] = await Promise.all([
			getDoc(doc(db, 'edudb_users', uid)).then((item) =>
				item.exists() ? (item.data() as Omit<Student, 'uid'>) : null,
			),
			getDoc(doc(db, 'edudb_candidates', uid)).then(
				(item) =>
					item.exists() ? { ...(item.data() as Omit<Candidate, 'uid'>), uid } : null,
				(error: { code?: string }) => {
					if (error.code === 'permission-denied') return null;

					throw error;
				},
			),
			this._awards.of([uid]),
		]);

		if (!student && !candidate) return null;

		if (student?.schoolSlug) await this._schools.load();

		const school = this._schools.schools().find(({ slug }) => slug === student?.schoolSlug);

		return {
			uid,
			name: candidate?.name ?? shortName(student?.displayName ?? ''),
			photoUrl: student?.photoUrl ?? '',
			city: candidate?.city ?? school?.city ?? '',
			place: school && {
				kind: 'schools',
				slug: environment.demo ? '' : school.slug,
				name: school.name,
			},
			candidate,
			// where a person worked shows only together with their availability for work
			awards: await this._withGivers(
				awards.filter(({ kind }) => candidate || kind !== 'owner'),
			),
		};
	}

	private async _withGivers(awards: Award[]): Promise<GivenAward[]> {
		const db = await this._firebase.firestore();

		if (!db || !awards.length) return awards;

		const { doc, getDoc } = await import('firebase/firestore/lite');

		if (awards.some(({ kind }) => kind === 'teacher')) await this._teachers.load();

		return Promise.all(
			awards.map(async (award) => {
				if (award.kind === 'teacher') {
					const teacher = this._teachers.teachers().find(({ uid }) => uid === award.by);

					return teacher
						? {
								...award,
								giver: {
									name: teacher.name,
									path: '/teachers',
									fragment: teacher.slug,
								},
							}
						: award;
				}
				if (award.kind === 'owner') {
					// the achievement stays when its giver is gone
					const company = await getDoc(doc(db, 'edudb_owners', award.by)).catch(
						() => null,
					);
					const data = company?.data() as Omit<Company, 'uid'> | undefined;

					return data
						? {
								...award,
								giver: {
									name: data.name,
									path: `/business/${data.business}`,
									fragment: data.slug,
								},
							}
						: award;
				}

				return { ...award, giver: { name: award.by, path: `/apps/${award.by}` } };
			}),
		);
	}
}
