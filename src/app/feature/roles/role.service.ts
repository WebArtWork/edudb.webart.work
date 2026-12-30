import { computed, inject, Service, signal } from '@angular/core';
import type { User } from 'firebase/auth';
import { environment } from '../../../environments/environment';
import { AuthService } from '../auth/auth.service';
import type { Role, TeacherRequest } from '../edudb/edudb.models';
import { FirebaseService } from '../firebase/firebase.service';
import { SchoolsService } from '../schools/schools.service';
import type { Company, OwnerRequest } from '../work/work.models';

/** What the person asked for and got. */
interface Access {
	uid: string;
	request: TeacherRequest | null;
	ownerRequest: OwnerRequest | null;
	company: Company | null;
}

/**
 * The role of the signed-in person. Admins are listed by email (the Firestore rules hold the same list);
 * a teacher is a user whose request to become a teacher was approved, a business owner one with a company. A person
 * can be both. Everyone else is a user.
 */
@Service()
export class RoleService {
	private readonly _auth = inject(AuthService);
	private readonly _firebase = inject(FirebaseService);
	private readonly _schools = inject(SchoolsService);

	/** All of it as read, with whose it is, so a sign-in as someone else never shows the last person's. */
	private readonly _access = signal<Access | undefined>(undefined);
	private readonly _own = computed(() => {
		const read = this._access();

		return read && read.uid === this._auth.user()?.uid ? read : undefined;
	});
	/** The person's own teacher request: `undefined` until loaded, `null` when there is none. */
	readonly request = computed(() => this._own()?.request);
	/** The same for the request to become a business owner. */
	readonly ownerRequest = computed(() => this._own()?.ownerRequest);
	/** The company of an approved business owner. */
	readonly company = computed(() => this._own()?.company);
	readonly role = computed<Role | null>(() => {
		const user = this._auth.user();

		if (!user) return null;
		if (this.isAdmin(user)) return 'admin';

		if (this.request()?.status === 'approved') return 'teacher';

		return this.company() ? 'owner' : 'user';
	});

	/**
	 * The school the person runs, or `undefined`. An admin sets it on the school (`directorUid`), so a person
	 * can be a director and a teacher at once. Needs the schools to be loaded.
	 */
	readonly directorSchool = computed(() => {
		const uid = this._auth.user()?.uid;

		return uid
			? this._schools.schools().find((school) => school.directorUid === uid)
			: undefined;
	});

	isAdmin(user: User | null | undefined): boolean {
		return (
			!!user?.emailVerified &&
			!!user.email &&
			environment.adminEmails.includes(user.email.toLowerCase())
		);
	}

	/** Reads the person's own requests and company (the teacher and the owner role depend on them). */
	async loadRequest(): Promise<void> {
		const user = await this._auth.whenReady();
		const db = await this._firebase.firestore();

		if (!user || !db) {
			this._access.set(
				user
					? { uid: user.uid, request: null, ownerRequest: null, company: null }
					: undefined,
			);

			return;
		}

		const { doc, getDoc } = await import('firebase/firestore/lite');
		const [request, ownerRequest, company] = await Promise.all(
			['edudb_teacherRequests', 'edudb_ownerRequests', 'edudb_owners'].map(async (name) => {
				const snapshot = await getDoc(doc(db, name, user.uid));

				return snapshot.exists() ? { ...snapshot.data(), uid: user.uid } : null;
			}),
		);

		this._access.set({
			uid: user.uid,
			request: request as TeacherRequest | null,
			ownerRequest: ownerRequest as OwnerRequest | null,
			company: company as Company | null,
		});
	}

	/** Asks to become a teacher. An admin sees the request on the Teachers page. */
	requestTeacher(answers: { categories: string[]; about: string }): Promise<void> {
		return this._request('edudb_teacherRequests', answers, true);
	}

	/** Asks to become a business owner. An admin sees the request on the Business owners page. */
	requestOwner(company: Omit<Company, 'uid' | 'slug'>): Promise<void> {
		return this._request('edudb_ownerRequests', company, false);
	}

	private async _request(name: string, answers: object, photo: boolean): Promise<void> {
		const user = await this._auth.whenReady();
		const db = await this._firebase.firestore();

		if (!user || !db) throw new Error('Sign in first.');

		const { doc, serverTimestamp, setDoc } = await import('firebase/firestore/lite');

		await setDoc(doc(db, name, user.uid), {
			...answers,
			displayName: user.displayName ?? '',
			email: user.email ?? '',
			...(photo ? { photoUrl: user.photoURL ?? '' } : {}),
			status: 'pending',
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp(),
		});
		await this.loadRequest();
	}
}
