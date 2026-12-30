import { inject, Service, signal } from '@angular/core';
import { freeSlug, SLUG_PATTERN, slugify } from '../edudb/slug';
import { FirebaseService } from '../firebase/firebase.service';
import type { Company, OwnerRequest } from './work.models';
import { WorkService } from './work.service';

/** Admin: the requests to become a business owner, and the owners. */
@Service()
export class OwnersService {
	private readonly _firebase = inject(FirebaseService);
	private readonly _work = inject(WorkService);

	readonly requests = signal<OwnerRequest[]>([]);
	readonly companies = signal<Company[]>([]);
	readonly loaded = signal(false);
	readonly failed = signal(false);

	async load(): Promise<void> {
		const db = await this._firebase.firestore();

		if (!db) return;

		try {
			const { collection, getDocs } = await import('firebase/firestore/lite');
			const [requests, companies] = await Promise.all([
				getDocs(collection(db, 'edudb_ownerRequests')),
				getDocs(collection(db, 'edudb_owners')),
			]);
			const order = { pending: 0, approved: 1, ignored: 2 };

			this.requests.set(
				requests.docs
					.map((item) => ({
						...(item.data() as Omit<OwnerRequest, 'uid'>),
						uid: item.id,
					}))
					.sort(
						(a, b) => order[a.status] - order[b.status] || a.name.localeCompare(b.name),
					),
			);
			this.companies.set(
				companies.docs
					.map((item) => ({ ...(item.data() as Omit<Company, 'uid'>), uid: item.id }))
					.sort((a, b) => a.name.localeCompare(b.name)),
			);
			this.failed.set(false);
		} catch {
			this.failed.set(true);
		} finally {
			this.loaded.set(true);
		}
	}

	/** The person becomes a business owner with the company from the request. */
	async approve({ uid, name, business, city, about }: OwnerRequest): Promise<void> {
		const { sdk, db } = await this._connect();
		const latin = slugify(name);
		const slug = await freeSlug(
			// a name of one letter, or without Latin and Cyrillic letters, gives no slug the rules accept
			SLUG_PATTERN.test(latin) ? latin : `company-${slugify(uid).slice(0, 6) || 'new'}`,
			async (candidate) => {
				const same = await sdk.getDocs(
					sdk.query(
						sdk.collection(db, 'edudb_owners'),
						sdk.where('business', '==', business),
						sdk.where('slug', '==', candidate),
					),
				);

				return same.docs.some(({ id }) => id !== uid);
			},
		);
		const batch = sdk.writeBatch(db);

		batch.set(sdk.doc(db, 'edudb_owners', uid), {
			slug,
			name,
			business,
			city,
			about,
			createdAt: sdk.serverTimestamp(),
			updatedAt: sdk.serverTimestamp(),
		});
		batch.update(sdk.doc(db, 'edudb_ownerRequests', uid), {
			status: 'approved',
			updatedAt: sdk.serverTimestamp(),
		});
		await batch.commit();
		await this.load();
	}

	async ignore({ uid }: OwnerRequest): Promise<void> {
		const { sdk, db } = await this._connect();

		await sdk.updateDoc(sdk.doc(db, 'edudb_ownerRequests', uid), {
			status: 'ignored',
			updatedAt: sdk.serverTimestamp(),
		});
		await this.load();
	}

	/** Takes the role away: the jobs with their applications go first, then the company. The account stays. */
	async remove({ uid }: Company): Promise<void> {
		const { sdk, db } = await this._connect();

		for (const job of await this._work.jobsOf(uid)) await this._work.removeJob(job);

		const request = sdk.doc(db, 'edudb_ownerRequests', uid);
		const batch = sdk.writeBatch(db);

		batch.delete(sdk.doc(db, 'edudb_owners', uid));
		// it is gone when the person has deleted their account
		if ((await sdk.getDoc(request)).exists())
			batch.update(request, { status: 'ignored', updatedAt: sdk.serverTimestamp() });
		await batch.commit();
		await this.load();
	}

	private async _connect() {
		const [db, sdk] = await Promise.all([
			this._firebase.firestore(),
			import('firebase/firestore/lite'),
		]);

		if (!db) throw new Error('No connection.');

		return { sdk, db };
	}
}
