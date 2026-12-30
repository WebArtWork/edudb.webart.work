import { inject, signal } from '@angular/core';
import type { Place } from '../edudb/edudb.models';
import { freeSlug } from '../edudb/slug';
import { FirebaseService } from '../firebase/firebase.service';

/** The places of one kind, a Firestore collection that an admin keeps. Read once and kept. */
export abstract class PlaceList<T extends Place> {
	protected readonly firebase = inject(FirebaseService);

	/** The Firestore collection. The slug of a place is the id of its document. */
	protected abstract readonly collection: string;

	/** By city, then by name. */
	readonly items = signal<T[]>([]);
	/** `true` once the list was read (or could not be). */
	readonly loaded = signal(false);
	readonly failed = signal(false);

	private _loading: Promise<void> | null = null;
	/** The reads started so far: a slow one must not replace the result of a newer one. */
	private _reads = 0;

	/** The fields of the document, as the rules accept them. */
	protected abstract fields(place: T): Record<string, unknown>;

	load(): Promise<void> {
		this._loading ??= this._fetch();

		return this._loading;
	}

	reload(): Promise<void> {
		this._loading = null;

		return this.load();
	}

	/**
	 * Admin: creates the place or updates it. A new one whose slug is taken gets the next free one (`kp-7-2`),
	 * so it never overwrites another. Returns the slug it was saved under.
	 */
	async save(place: T, create = false): Promise<string> {
		const db = await this.firebase.firestore();

		if (!db) return place.slug;

		const { doc, getDoc, serverTimestamp, setDoc } = await import('firebase/firestore/lite');
		const slug = create
			? await freeSlug(place.slug, async (candidate) =>
					(await getDoc(doc(db, this.collection, candidate))).exists(),
				)
			: place.slug;

		await setDoc(doc(db, this.collection, slug), {
			...this.fields(place),
			updatedAt: serverTimestamp(),
		});
		await this.reload();

		return slug;
	}

	/** Admin: removes the place. */
	async remove(slug: string): Promise<void> {
		const db = await this.firebase.firestore();

		if (!db) return;

		const { deleteDoc, doc } = await import('firebase/firestore/lite');

		await deleteDoc(doc(db, this.collection, slug));
		await this.reload();
	}

	private async _fetch(): Promise<void> {
		const read = ++this._reads;
		const db = await this.firebase.firestore();

		if (!db) return;

		try {
			const { collection, getDocs } = await import('firebase/firestore/lite');
			const snapshot = await getDocs(collection(db, this.collection));

			if (read !== this._reads) return;

			this.items.set(
				snapshot.docs
					.map((item) => ({ ...item.data(), slug: item.id }) as T)
					.sort((a, b) => a.city.localeCompare(b.city) || a.name.localeCompare(b.name)),
			);
			this.failed.set(false);
		} catch {
			if (read !== this._reads) return;
			this.failed.set(true);
			// the next load tries again
			this._loading = null;
		} finally {
			if (read === this._reads) this.loaded.set(true);
		}
	}
}
