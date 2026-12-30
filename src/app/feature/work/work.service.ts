import { inject, Service } from '@angular/core';
import { environment } from '../../../environments/environment';
import { AuthService } from '../auth/auth.service';
import { FirebaseService } from '../firebase/firebase.service';
import { publicDocuments } from '../firebase/public-documents';
import { AwardsService } from './awards.service';
import type {
	Application,
	Award,
	Candidate,
	CandidateDraft,
	Company,
	Job,
	JobDraft,
	MyApplication,
} from './work.models';
import { sampleCandidates, sampleCompanies, sampleJobs } from './work.sample';

/** A student in a list, with the achievements that prove skills for the business. */
export interface ProvedCandidate extends Candidate {
	awards: Award[];
}

/** A company with the number of its open jobs. */
export interface RankedCompany extends Company {
	jobs: number;
}

/** Jobs, students available for work, and what connects them: applications and proposals. */
@Service()
export class WorkService {
	private readonly _auth = inject(AuthService);
	private readonly _firebase = inject(FirebaseService);
	private readonly _awards = inject(AwardsService);

	/** The open jobs of a kind of business. */
	async openJobs(business: string): Promise<Job[]> {
		const jobs = this._jobs('business', business).then((all) => all.filter(({ open }) => open));

		// in development the samples also stand in for a database that cannot be read
		return environment.samples
			? [...(await jobs.catch(() => [])), ...sampleJobs(business)]
			: jobs;
	}

	/** The companies of a kind of business, by name. */
	async companies(business: string): Promise<Company[]> {
		const companies = this._companies(business);

		return environment.samples
			? [
					...(await companies.catch(() => [])),
					...sampleCompanies.filter((company) => company.business === business),
				]
			: companies;
	}

	/** The companies of all kinds, the ones with the most open jobs first. In the footer, so without the Firebase SDK. */
	async rankedCompanies(): Promise<RankedCompany[]> {
		const [companies, jobs] = environment.samples
			? [
					sampleCompanies,
					sampleCompanies.flatMap(({ slug, business }) =>
						sampleJobs(business).filter(({ companySlug }) => companySlug === slug),
					),
				]
			: await Promise.all([
					publicDocuments<Omit<Company, 'uid'>>('edudb_owners').then((all) =>
						all.map(({ id, ...company }) => ({ ...company, uid: id })),
					),
					publicDocuments<Omit<Job, 'id'>>('edudb_jobs', { field: 'open', value: true }),
				]);
		const count = new Map<string, number>();

		for (const { ownerUid } of jobs) count.set(ownerUid, (count.get(ownerUid) ?? 0) + 1);

		return companies
			.map((company) => ({ ...company, jobs: count.get(company.uid) ?? 0 }))
			.sort((a, b) => b.jobs - a.jobs || a.name.localeCompare(b.name));
	}

	/** Owner: what is needed to send a proposal: the open jobs, and everyone they are in touch with. */
	async offersOf(ownerUid: string): Promise<{ jobs: Job[]; applications: Application[] }> {
		const [jobs, applications] = await Promise.all([
			this.jobsOf(ownerUid),
			this.applicationsTo(ownerUid),
		]);

		return { jobs: jobs.filter(({ open }) => open), applications };
	}

	/** Every job of an owner, the open ones on top. */
	async jobsOf(ownerUid: string): Promise<Job[]> {
		const jobs = await this._jobs('ownerUid', ownerUid);

		return jobs.sort((a, b) => Number(b.open) - Number(a.open));
	}

	/** Owner: creates a job, or changes the one with this id. An admin only changes. */
	async saveJob(company: Company, draft: JobDraft, id?: string): Promise<void> {
		const { sdk, db } = await this._connect();
		const jobs = sdk.collection(db, 'edudb_jobs');

		if (id)
			return sdk.updateDoc(sdk.doc(jobs, id), {
				...draft,
				updatedAt: sdk.serverTimestamp(),
			});

		await sdk.setDoc(sdk.doc(jobs), {
			...draft,
			ownerUid: company.uid,
			company: company.name,
			companySlug: company.slug,
			business: company.business,
			createdAt: sdk.serverTimestamp(),
			updatedAt: sdk.serverTimestamp(),
		});
	}

	/** Deletes the job with its applications. The job goes last: if something fails, it can be deleted again. */
	async removeJob({ id, ownerUid }: Pick<Job, 'id' | 'ownerUid'>): Promise<void> {
		const { sdk, db } = await this._connect();
		const applications = await sdk.getDocs(
			sdk.query(
				sdk.collection(db, 'edudb_applications'),
				sdk.where('ownerUid', '==', ownerUid),
				sdk.where('jobId', '==', id),
			),
		);

		await Promise.all(applications.docs.map((item) => sdk.deleteDoc(item.ref)));
		await sdk.deleteDoc(sdk.doc(db, 'edudb_jobs', id));
	}

	/**
	 * The students available for a kind of business who have proved a skill for it: an achievement in one of the
	 * `categories` of its roles, or a practical one from an owner of the same kind of business. Owners also get people of 16 and 17.
	 */
	async candidates(
		business: string,
		categories: string[],
		asOwner: boolean,
	): Promise<ProvedCandidate[]> {
		const people = this._proved(business, categories, asOwner);

		return environment.samples && !asOwner
			? [...(await people.catch(() => [])), ...sampleCandidates(business, categories)]
			: people;
	}

	private async _proved(
		business: string,
		categories: string[],
		asOwner: boolean,
	): Promise<ProvedCandidate[]> {
		const db = await this._firebase.firestore();

		if (!db) return [];

		const { collection, getDocs, query, where } = await import('firebase/firestore/lite');
		// the rules let everybody else list adults only, so the query has to ask for them
		const snapshot = await getDocs(
			query(
				collection(db, 'edudb_candidates'),
				where('businesses', 'array-contains', business),
				...(asOwner ? [] : [where('adult', '==', true)]),
			),
		);
		const people = snapshot.docs.map((item) => ({
			...(item.data() as Omit<Candidate, 'uid'>),
			uid: item.id,
		}));
		const awards = await this._awards.of(people.map(({ uid }) => uid));

		return people
			.map((person) => ({
				...person,
				awards: awards.filter(
					({ uid, kind, skill }) =>
						uid === person.uid &&
						(kind === 'owner' ? skill === business : categories.includes(skill)),
				),
			}))
			.filter((person) => person.awards.length)
			.sort((a, b) => b.awards.length - a.awards.length || a.name.localeCompare(b.name));
	}

	/** What the signed-in person published about themselves, or `null` when they are not available for work. */
	async myCandidate(): Promise<Candidate | null> {
		const { sdk, db, user } = await this._connect();
		const snapshot = await sdk.getDoc(sdk.doc(db, 'edudb_candidates', user.uid));

		return snapshot.exists()
			? { ...(snapshot.data() as Omit<Candidate, 'uid'>), uid: user.uid }
			: null;
	}

	/** Makes the person available for work. `adult` has to match the birth date in their profile. */
	async saveCandidate(draft: CandidateDraft, adult: boolean): Promise<void> {
		const { sdk, db, user } = await this._connect();

		await sdk.setDoc(sdk.doc(db, 'edudb_candidates', user.uid), {
			...draft,
			adult,
			updatedAt: sdk.serverTimestamp(),
		});
	}

	async removeCandidate(): Promise<void> {
		const { sdk, db, user } = await this._connect();

		await sdk.deleteDoc(sdk.doc(db, 'edudb_candidates', user.uid));
	}

	/** Student: what they applied to and the proposals they got, with the jobs. */
	async myApplications(): Promise<MyApplication[]> {
		const { sdk, db, user } = await this._connect();
		const applications = await this._applications('uid', user.uid);

		return Promise.all(
			applications.map(async (item) => {
				const job = await sdk.getDoc(sdk.doc(db, 'edudb_jobs', item.jobId));

				return {
					...item,
					job: job.exists() ? { ...(job.data() as Omit<Job, 'id'>), id: job.id } : null,
				};
			}),
		);
	}

	/** Owner: every application and proposal of their jobs. */
	applicationsTo(ownerUid: string): Promise<Application[]> {
		return this._applications('ownerUid', ownerUid);
	}

	/** Student: applies to a job. */
	apply(job: Job, me: Candidate, studentContact: string): Promise<void> {
		return this._create(job, me, { from: 'student', studentContact, ownerContact: '' });
	}

	/** Owner: sends a proposal to a student. */
	propose(job: Job, student: Candidate, ownerContact: string): Promise<void> {
		return this._create(job, student, { from: 'owner', studentContact: '', ownerContact });
	}

	/** Accepts, declines, or changes the contact one shares. The rules check which side may change what. */
	async change(
		{ jobId, uid }: Application,
		changes: Partial<Pick<Application, 'status' | 'studentContact' | 'ownerContact'>>,
	): Promise<void> {
		const { sdk, db } = await this._connect();

		await sdk.updateDoc(sdk.doc(db, 'edudb_applications', `${jobId}_${uid}`), {
			...changes,
			updatedAt: sdk.serverTimestamp(),
		});
	}

	/** Takes an application or a proposal back. */
	async withdraw({ jobId, uid }: Application): Promise<void> {
		const { sdk, db } = await this._connect();

		await sdk.deleteDoc(sdk.doc(db, 'edudb_applications', `${jobId}_${uid}`));
	}

	private async _create(
		job: Job,
		student: Candidate,
		part: Pick<Application, 'from' | 'studentContact' | 'ownerContact'>,
	): Promise<void> {
		const { sdk, db } = await this._connect();

		await sdk.setDoc(sdk.doc(db, 'edudb_applications', `${job.id}_${student.uid}`), {
			...part,
			jobId: job.id,
			ownerUid: job.ownerUid,
			uid: student.uid,
			name: student.name,
			status: 'pending' satisfies Application['status'],
			createdAt: sdk.serverTimestamp(),
			updatedAt: sdk.serverTimestamp(),
		});
	}

	private async _applications(field: 'uid' | 'ownerUid', uid: string): Promise<Application[]> {
		const { sdk, db } = await this._connect();
		const snapshot = await sdk.getDocs(
			sdk.query(sdk.collection(db, 'edudb_applications'), sdk.where(field, '==', uid)),
		);

		return snapshot.docs
			.map((item) => item.data() as Application)
			.sort((a, b) => a.name.localeCompare(b.name));
	}

	private async _companies(business: string): Promise<Company[]> {
		const db = await this._firebase.firestore();

		if (!db) return [];

		const { collection, getDocs, query, where } = await import('firebase/firestore/lite');
		const snapshot = await getDocs(
			query(collection(db, 'edudb_owners'), where('business', '==', business)),
		);

		return snapshot.docs
			.map((item) => ({ ...(item.data() as Omit<Company, 'uid'>), uid: item.id }))
			.sort((a, b) => a.name.localeCompare(b.name));
	}

	private async _jobs(field: 'business' | 'ownerUid', value: string): Promise<Job[]> {
		const db = await this._firebase.firestore();

		if (!db) return [];

		const { collection, getDocs, query, where } = await import('firebase/firestore/lite');
		const snapshot = await getDocs(
			query(collection(db, 'edudb_jobs'), where(field, '==', value)),
		);

		return snapshot.docs
			.map((item) => ({ ...(item.data() as Omit<Job, 'id'>), id: item.id }))
			.sort((a, b) => a.role.localeCompare(b.role) || a.id.localeCompare(b.id));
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
