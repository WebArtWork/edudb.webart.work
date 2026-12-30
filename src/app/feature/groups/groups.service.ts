import { inject, Service } from '@angular/core';
import type { DocumentReference } from 'firebase/firestore/lite';
import { environment } from '../../../environments/environment';
import { AuthService } from '../auth/auth.service';
import type { Teacher } from '../edudb/edudb.data';
import { FirebaseService } from '../firebase/firebase.service';
import type { Group, GroupDraft, GroupMember, MemberStatus } from './group.models';
import { sampleGroups } from './groups.sample';

/** Firestore allows 500 writes in one batch. */
const BATCH_SIZE = 400;

/**
 * Group classes of the teachers and the requests to join them. `taken` always changes in one transaction with
 * the request that takes or frees the seat. How to attend is a separate document, for accepted students only.
 */
@Service()
export class GroupsService {
	private readonly _auth = inject(AuthService);
	private readonly _firebase = inject(FirebaseService);

	/** The groups of a teacher, the first to start on top. */
	async ofTeacher(teacher: Teacher): Promise<Group[]> {
		// sample teachers have no groups in the database
		if (this.isSample(teacher.uid)) return environment.samples ? sampleGroups(teacher) : [];

		const db = await this._firebase.firestore();

		if (!db) return [];

		const { collection, getDocs, query, where } = await import('firebase/firestore/lite');
		const snapshot = await getDocs(
			query(collection(db, 'edudb_groups'), where('teacherSlug', '==', teacher.slug)),
		);

		return snapshot.docs
			.map((item) => ({ ...(item.data() as Omit<Group, 'id'>), id: item.id }))
			.sort((a, b) => a.startsOn.localeCompare(b.startsOn) || a.title.localeCompare(b.title));
	}

	isSample(uid: string): boolean {
		return uid.startsWith('demo-');
	}

	/** The groups the signed-in person asked to join, with the answers. */
	async mine(): Promise<Record<string, MemberStatus>> {
		const members = await this._members('uid');

		return Object.fromEntries(members.map(({ groupId, status }) => [groupId, status]));
	}

	/** Asks the teacher for a seat. */
	async join(group: Group): Promise<void> {
		const { sdk, db, user } = await this._connect();

		await sdk.setDoc(sdk.doc(db, 'edudb_groupMembers', `${group.id}_${user.uid}`), {
			groupId: group.id,
			ownerUid: group.ownerUid,
			uid: user.uid,
			name: (user.displayName || user.email || '').slice(0, 200),
			status: 'pending' satisfies MemberStatus,
			createdAt: sdk.serverTimestamp(),
			updatedAt: sdk.serverTimestamp(),
		});
	}

	/** Takes the request back, or leaves the group. */
	async leave(groupId: string): Promise<void> {
		const { sdk, db, user } = await this._connect();
		const memberRef = sdk.doc(db, 'edudb_groupMembers', `${groupId}_${user.uid}`);
		const groupRef = sdk.doc(db, 'edudb_groups', groupId);

		await sdk.runTransaction(db, async (transaction) => {
			const member = await transaction.get(memberRef);
			const group = await transaction.get(groupRef);

			if (member.data()?.['status'] === 'accepted' && group.exists())
				transaction.update(groupRef, { taken: group.data()['taken'] - 1 });
			transaction.delete(memberRef);
		});
	}

	/** The link or the address of the lessons. Refused for everybody but the teacher, an admin and accepted students. */
	async howToAttend(groupId: string): Promise<string> {
		const { sdk, db } = await this._connect();
		const snapshot = await sdk.getDoc(
			sdk.doc(db, 'edudb_groups', groupId, 'private', 'details'),
		);

		return (snapshot.data()?.['text'] as string | undefined) ?? '';
	}

	/** Teacher or admin: every request to the groups of this teacher. */
	requests(teacher: Teacher): Promise<GroupMember[]> {
		return this._members('ownerUid', teacher.uid);
	}

	/** Teacher or admin: creates a group, or changes the one with this id. */
	async save(teacher: Teacher, draft: GroupDraft, details: string, id?: string): Promise<void> {
		const { sdk, db } = await this._connect();
		const groups = sdk.collection(db, 'edudb_groups');
		const ref = id ? sdk.doc(groups, id) : sdk.doc(groups);
		const batch = sdk.writeBatch(db);

		if (id) batch.update(ref, { ...draft, updatedAt: sdk.serverTimestamp() });
		else
			batch.set(ref, {
				...draft,
				teacherSlug: teacher.slug,
				ownerUid: teacher.uid,
				taken: 0,
				createdAt: sdk.serverTimestamp(),
				updatedAt: sdk.serverTimestamp(),
			});
		batch.set(sdk.doc(ref, 'private', 'details'), { text: details });
		await batch.commit();
	}

	/** Teacher or admin: accepts or declines a student. Declining an accepted one frees the seat. */
	async answer(member: GroupMember, status: MemberStatus): Promise<void> {
		const { sdk, db } = await this._connect();
		const memberRef = sdk.doc(db, 'edudb_groupMembers', `${member.groupId}_${member.uid}`);
		const groupRef = sdk.doc(db, 'edudb_groups', member.groupId);

		await sdk.runTransaction(db, async (transaction) => {
			const current = (await transaction.get(memberRef)).data()?.['status'];
			const taken = (await transaction.get(groupRef)).data()?.['taken'] as number;
			const change = Number(status === 'accepted') - Number(current === 'accepted');

			// the student has taken the request back
			if (!current) return;

			transaction.update(memberRef, { status, updatedAt: sdk.serverTimestamp() });
			if (change)
				transaction.update(groupRef, {
					taken: taken + change,
					updatedAt: sdk.serverTimestamp(),
				});
		});
	}

	/** Teacher or admin: deletes the group with its requests. */
	async remove({ id: groupId, ownerUid }: Group): Promise<void> {
		const { sdk, db } = await this._connect();
		const members = await sdk.getDocs(
			sdk.query(
				sdk.collection(db, 'edudb_groupMembers'),
				sdk.where('ownerUid', '==', ownerUid),
				sdk.where('groupId', '==', groupId),
			),
		);
		const group = sdk.doc(db, 'edudb_groups', groupId);
		const accepted = (item: (typeof members.docs)[number]) =>
			item.data()['status'] === 'accepted';
		// The group goes last: if something fails, it is still in the list to delete again. The accepted students
		// (100 at most) go in the same batch, so the group never counts seats of students who are gone.
		const others = members.docs.filter((item) => !accepted(item)).map((item) => item.ref);
		const last: DocumentReference[] = [
			...members.docs.filter(accepted).map((item) => item.ref),
			sdk.doc(group, 'private', 'details'),
			group,
		];

		const batches = Array.from({ length: Math.ceil(others.length / BATCH_SIZE) }, (_, index) =>
			others.slice(index * BATCH_SIZE, (index + 1) * BATCH_SIZE),
		);

		for (const refs of [...batches, last]) {
			const batch = sdk.writeBatch(db);

			for (const ref of refs) batch.delete(ref);
			await batch.commit();
		}
	}

	private async _members(field: 'uid' | 'ownerUid', uid?: string): Promise<GroupMember[]> {
		const { sdk, db, user } = await this._connect();
		const snapshot = await sdk.getDocs(
			sdk.query(
				sdk.collection(db, 'edudb_groupMembers'),
				sdk.where(field, '==', uid ?? user.uid),
			),
		);

		return snapshot.docs
			.map((item) => item.data() as GroupMember)
			.sort((a, b) => a.name.localeCompare(b.name));
	}

	private async _connect() {
		const [user, db, sdk] = await Promise.all([
			this._auth.whenReady(),
			this._firebase.firestore(),
			import('firebase/firestore/lite'),
		]);

		if (!user || !db) throw new Error('Sign in first.');

		return { sdk, db, user };
	}
}
