import { Service } from '@angular/core';
import type { School, Student } from '../edudb/edudb.models';
import { PlaceList } from '../places/place-list';

/** The schools (Firestore: edudb_schools) and the people who chose them (edudb_users). */
@Service()
export class SchoolsService extends PlaceList<School> {
	protected override readonly collection = 'edudb_schools';

	readonly schools = this.items.asReadonly();

	protected override fields({ name, city, description, directorUid }: School) {
		return { name, city, description, ...(directorUid ? { directorUid } : {}) };
	}

	/** Admin: removes the school, and takes the people who chose it off it, so none of them points at nothing. */
	override async remove(slug: string): Promise<void> {
		const db = await this.firebase.firestore();

		if (!db) return;

		const { collection, getDocs, query, serverTimestamp, where, writeBatch } =
			await import('firebase/firestore/lite');
		const students = await getDocs(
			query(collection(db, 'edudb_users'), where('schoolSlug', '==', slug)),
		);

		// a batch holds at most 500 writes
		for (let start = 0; start < students.docs.length; start += 500) {
			const batch = writeBatch(db);

			for (const student of students.docs.slice(start, start + 500)) {
				batch.update(student.ref, { schoolSlug: '', updatedAt: serverTimestamp() });
			}

			await batch.commit();
		}

		await super.remove(slug);
	}

	/** The people who chose the school, best first. Points are written by the apps. */
	async students(slug: string): Promise<Student[]> {
		const db = await this.firebase.firestore();

		if (!db) return [];

		const { collection, getDocs, query, where } = await import('firebase/firestore/lite');
		const snapshot = await getDocs(
			query(collection(db, 'edudb_users'), where('schoolSlug', '==', slug)),
		);

		return snapshot.docs
			.map((item) => ({ ...(item.data() as Omit<Student, 'uid'>), uid: item.id }))
			.sort((a, b) => b.points - a.points || a.displayName.localeCompare(b.displayName));
	}

	/** The school the person chose (an empty string when none). */
	async chosen(uid: string): Promise<string> {
		const db = await this.firebase.firestore();

		if (!db) return '';

		const { doc, getDoc } = await import('firebase/firestore/lite');
		const snapshot = await getDoc(doc(db, 'edudb_users', uid));

		return snapshot.exists() ? ((snapshot.data()['schoolSlug'] as string) ?? '') : '';
	}

	/** The person chooses a school; their name and photo then show on its page. Points stay as they are. */
	async choose(
		user: { uid: string; displayName: string | null; photoURL: string | null },
		schoolSlug: string,
		minor = false,
	): Promise<void> {
		const db = await this.firebase.firestore();

		if (!db) return;

		const { doc, getDoc, serverTimestamp, setDoc } = await import('firebase/firestore/lite');
		const reference = doc(db, 'edudb_users', user.uid);
		const existing = await getDoc(reference);

		await setDoc(reference, {
			// the school page is public: under 18 shows the first name only, without the photo
			displayName: minor ? (user.displayName ?? '').split(' ')[0] : (user.displayName ?? ''),
			photoUrl: minor ? '' : (user.photoURL ?? ''),
			schoolSlug,
			points: existing.exists() ? (existing.data()['points'] ?? 0) : 0,
			updatedAt: serverTimestamp(),
		});
	}
}
