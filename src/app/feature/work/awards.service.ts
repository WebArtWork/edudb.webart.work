import { inject, Service } from '@angular/core';
import { FirebaseService } from '../firebase/firebase.service';
import type { Award, AwardKind } from './work.models';

/** Firestore allows 30 values in one `in`. */
const CHUNK = 30;

/** The achievements of students. Teachers and owners give them by hand; how apps do it is decided later. */
@Service()
export class AwardsService {
	private readonly _firebase = inject(FirebaseService);

	/**
	 * The achievements of these people. The ones from owners tell where a person worked, so the rules show them
	 * only to those who may see that the person is available for work; for others they are left out.
	 */
	async of(uids: string[]): Promise<Award[]> {
		const chunks = Array.from({ length: Math.ceil(uids.length / CHUNK) }, (_, index) =>
			uids.slice(index * CHUNK, (index + 1) * CHUNK),
		);
		const found = await Promise.all([
			// the rules check a query, not its results: each one asks only for what they allow
			...chunks.flatMap((chunk) =>
				(['app', 'teacher'] as const).map((kind) =>
					this._find(['uid', 'in', chunk], ['kind', '==', kind]),
				),
			),
			...uids.map((uid) =>
				this._find(['uid', '==', uid], ['kind', '==', 'owner']).catch(
					(error: { code?: string }) => {
						if (error.code === 'permission-denied') return [];

						throw error;
					},
				),
			),
		]);

		return found.flat();
	}

	/** Everything a teacher or an owner gave, for themselves or an admin. */
	givenBy(by: string): Promise<Award[]> {
		return this._find(['by', '==', by]);
	}

	private async _find(...filters: [string, 'in' | '==', unknown][]): Promise<Award[]> {
		const db = await this._firebase.firestore();

		if (!db) return [];

		const { collection, getDocs, query, where } = await import('firebase/firestore/lite');
		const { docs } = await getDocs(
			query(collection(db, 'edudb_awards'), ...filters.map((filter) => where(...filter))),
		);

		return docs.map((item) => ({ ...(item.data() as Omit<Award, 'id'>), id: item.id }));
	}

	/** A teacher gives it for the category of a group, an owner for the business of a job. Once for each. */
	async give(award: Omit<Award, 'id'>, source: string): Promise<void> {
		const db = await this._firebase.firestore();

		if (!db) throw new Error('No connection.');

		const { doc, serverTimestamp, setDoc } = await import('firebase/firestore/lite');

		// `source` is the group or the job where they met: the rules check that the student was accepted there
		await setDoc(doc(db, 'edudb_awards', this.idOf(award)), {
			...award,
			source,
			createdAt: serverTimestamp(),
		});
	}

	async takeBack(id: string): Promise<void> {
		const db = await this._firebase.firestore();

		if (!db) throw new Error('No connection.');

		const { deleteDoc, doc } = await import('firebase/firestore/lite');

		await deleteDoc(doc(db, 'edudb_awards', id));
	}

	idOf({ uid, kind, by, skill }: { uid: string; kind: AwardKind; by: string; skill: string }) {
		return `${uid}_${kind}_${by}_${skill}`;
	}
}
