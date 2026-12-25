import { inject, Service } from '@angular/core';
import type { DocumentData, QuerySnapshot } from 'firebase/firestore';
import { AuthService } from '../auth/auth.service';
import { apps } from '../edudb/edudb.data';
import { FirebaseService } from '../firebase/firebase.service';
import { RoleService } from '../roles/role.service';
import type {
	AppPerson,
	Report,
	ReportContext,
	ReportMessage,
	ReportStatus,
	ReportWriter,
} from './report.models';

/** The inbox shows this many messages of an app, the last written first. */
const INBOX_LIMIT = 200;

/** Private messages from learners to the people of an app, and who those people are. */
@Service()
export class ReportsService {
	private readonly _firebase = inject(FirebaseService);
	private readonly _auth = inject(AuthService);
	private readonly _roles = inject(RoleService);

	async send(app: string, context: ReportContext, text: string): Promise<void> {
		const { sdk, db, uid } = await this._connect();

		await sdk.addDoc(sdk.collection(db, 'edudb_apps', app, 'reports'), {
			...context,
			uid,
			text,
			status: 'open',
			createdAt: sdk.serverTimestamp(),
			updatedAt: sdk.serverTimestamp(),
		});
	}

	/** What the signed-in person wrote about the app, the last written first. */
	async mine(app: string): Promise<Report[]> {
		const { sdk, db, uid } = await this._connect();
		const snapshot = await sdk.getDocs(
			sdk.query(
				sdk.collection(db, 'edudb_apps', app, 'reports'),
				sdk.where('uid', '==', uid),
			),
		);

		// sorted here: a filter and an order together would need an index
		return this._list(app, snapshot).sort(
			(a, b) => (b.updatedAt?.toMillis() ?? 0) - (a.updatedAt?.toMillis() ?? 0),
		);
	}

	/** Every message about the app. Only for its people and the admins. */
	async ofApp(app: string): Promise<Report[]> {
		const { sdk, db } = await this._connect();
		const snapshot = await sdk.getDocs(
			sdk.query(
				sdk.collection(db, 'edudb_apps', app, 'reports'),
				sdk.orderBy('updatedAt', 'desc'),
				sdk.limit(INBOX_LIMIT),
			),
		);

		return this._list(app, snapshot);
	}

	/** Follows the answers of one message. Returns how to stop. */
	async watchMessages(
		report: Report,
		next: (messages: ReportMessage[]) => void,
		fail: () => void,
	): Promise<() => void> {
		const { sdk, db } = await this._connect();
		const messages = sdk.collection(
			db,
			'edudb_apps',
			report.app,
			'reports',
			report.id,
			'messages',
		);

		return sdk.onSnapshot(
			sdk.query(messages, sdk.orderBy('createdAt')),
			(snapshot) =>
				next(
					snapshot.docs.map(
						(item) =>
							({
								...item.data({ serverTimestamps: 'estimate' }),
								id: item.id,
							}) as ReportMessage,
					),
				),
			fail,
		);
	}

	/** Adds a message and moves the report on: a learner opens it again, a person answers it. */
	async reply(report: Report, from: ReportWriter, text: string): Promise<void> {
		const { sdk, db, uid } = await this._connect();
		const ref = sdk.doc(db, 'edudb_apps', report.app, 'reports', report.id);
		const batch = sdk.writeBatch(db);

		batch.set(sdk.doc(sdk.collection(ref, 'messages')), {
			uid,
			from,
			text,
			createdAt: sdk.serverTimestamp(),
		});
		batch.update(ref, {
			status: (from === 'person' ? 'answered' : 'open') satisfies ReportStatus,
			updatedAt: sdk.serverTimestamp(),
		});
		await batch.commit();
	}

	async setStatus(report: Report, status: ReportStatus): Promise<void> {
		const { sdk, db } = await this._connect();

		await sdk.updateDoc(sdk.doc(db, 'edudb_apps', report.app, 'reports', report.id), {
			status,
			updatedAt: sdk.serverTimestamp(),
		});
	}

	/** Removes the message with its answers. For the learner who wrote it and the admins. */
	async remove(report: Report): Promise<void> {
		const { sdk, db } = await this._connect();
		const ref = sdk.doc(db, 'edudb_apps', report.app, 'reports', report.id);
		const answers = (await sdk.getDocs(sdk.collection(ref, 'messages'))).docs;

		// the report goes last: the rules read it to know who may delete its answers
		for (let start = 0; start < answers.length; start += 500) {
			const batch = sdk.writeBatch(db);

			for (const answer of answers.slice(start, start + 500)) batch.delete(answer.ref);
			await batch.commit();
		}
		await sdk.deleteDoc(ref);
	}

	/** The people responsible for the app. Public. */
	async people(app: string): Promise<AppPerson[]> {
		const db = await this._firebase.firestore();

		if (!db) return [];

		const { collection, getDocs } = await import('firebase/firestore');
		const snapshot = await getDocs(collection(db, 'edudb_apps', app, 'people'));

		return snapshot.docs
			.map((item) => ({ ...(item.data() as Omit<AppPerson, 'uid'>), uid: item.id }))
			.sort((a, b) => a.name.localeCompare(b.name));
	}

	/** The apps the signed-in person answers for: every app for an admin. */
	async myApps(): Promise<string[]> {
		const { sdk, db, uid } = await this._connect();

		if (this._roles.isAdmin(this._auth.user())) return apps.map((app) => app.slug);

		const found = await Promise.all(
			apps.map((app) => sdk.getDoc(sdk.doc(db, 'edudb_apps', app.slug, 'people', uid))),
		);

		return apps.filter((_, index) => found[index].exists()).map((app) => app.slug);
	}

	/** Admin: adds a person to the app, or changes the one with this uid. */
	async savePerson(app: string, { uid, name, photoUrl, role }: AppPerson): Promise<void> {
		const { sdk, db } = await this._connect();

		await sdk.setDoc(sdk.doc(db, 'edudb_apps', app, 'people', uid), {
			name,
			photoUrl,
			role,
			updatedAt: sdk.serverTimestamp(),
		});
	}

	/** Admin: the person no longer sees the messages of the app. */
	async removePerson(app: string, uid: string): Promise<void> {
		const { sdk, db } = await this._connect();

		await sdk.deleteDoc(sdk.doc(db, 'edudb_apps', app, 'people', uid));
	}

	private _list(app: string, snapshot: QuerySnapshot<DocumentData>): Report[] {
		return snapshot.docs.map(
			(item) =>
				({
					...item.data({ serverTimestamps: 'estimate' }),
					id: item.id,
					app,
				}) as Report,
		);
	}

	private async _connect() {
		const [user, db, sdk] = await Promise.all([
			this._auth.whenReady(),
			this._firebase.firestore(),
			import('firebase/firestore'),
		]);

		if (!user || !db) throw new Error('Sign in first.');

		return { sdk, db, uid: user.uid };
	}
}
