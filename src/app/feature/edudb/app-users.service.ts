import { DOCUMENT } from '@angular/common';
import { afterNextRender, computed, inject, Service, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { businessApps } from './business-apps.data';
import { apps, type EduApp } from './edudb.data';

export interface AppUsers {
	/** Everybody who has ever opened the app. */
	total: number;
	/** Those who opened it in the last 7 days. */
	week: number;
}

type UsersBySlug = Record<string, AppUsers>;

const slugs = [...apps, ...businessApps].map(({ slug }) => slug);

/** One user of this week weighs as much as this many users of all time. */
const weekWeight = 100;
const week = 7 * 24 * 60 * 60 * 1000;
/** The numbers are kept on the device this long, so moving between pages costs no reads. */
const maxAge = 60 * 60 * 1000;
const storageKey = 'edudb.appUsers';

/**
 * How many people use each app. The apps report their visitors to Firestore
 * (edudb_apps/{app}/visitors/{id}), see `app-users.md` in the learning repository. Here they are only
 * counted, through the REST API: the public pages do not need the Firebase SDK for it.
 */
@Service()
export class AppUsersService {
	private readonly _window = inject(DOCUMENT).defaultView;
	private readonly _users = signal<UsersBySlug>(environment.samples ? sampleUsers() : {});

	/** The apps people use most, first. Without numbers they keep the order of the catalogue. */
	readonly apps = computed(() => this.sort(apps));

	constructor() {
		if (!environment.samples)
			afterNextRender(() => {
				const load = () => void this._load();

				// after the page is ready to use; Safari has no requestIdleCallback
				if (typeof requestIdleCallback === 'function') requestIdleCallback(load, { timeout: 5000 });
				else setTimeout(load, 2000);
			});
	}

	/** `undefined` when nobody has been counted. */
	of(slug: string): AppUsers | undefined {
		const users = this._users()[slug];

		return users?.total ? users : undefined;
	}

	sort(list: readonly EduApp[]): EduApp[] {
		return [...list].sort((a, b) => this._score(b.slug) - this._score(a.slug));
	}

	private _score(slug: string): number {
		const users = this.of(slug);

		return users ? users.total + users.week * weekWeight : 0;
	}

	private async _load(): Promise<void> {
		const saved = this._saved();

		if (saved) this._users.set(saved.users);
		if (saved && Date.now() - saved.at < maxAge) return;

		try {
			const since = new Date(Date.now() - week).toISOString();
			const users: UsersBySlug = Object.fromEntries(
				await Promise.all(
					slugs.map(async (slug) => {
						const total = await count(slug);

						return [slug, { total, week: total ? await count(slug, since) : 0 }] as const;
					}),
				),
			);

			this._users.set(users);
			this._window?.localStorage.setItem(storageKey, JSON.stringify({ at: Date.now(), users }));
		} catch {
			// offline, or storage is blocked: the cards keep what they show
		}
	}

	private _saved(): { at: number; users: UsersBySlug } | null {
		try {
			const saved = JSON.parse(this._window?.localStorage.getItem(storageKey) ?? 'null');

			return typeof saved?.at === 'number' && saved.users ? saved : null;
		} catch {
			return null;
		}
	}
}

/** Counts the visitors of an app on the server, all of them or those seen since a date. */
async function count(app: string, since?: string): Promise<number> {
	const { apiKey, projectId } = environment.firebase;
	const response = await fetch(
		`https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/edudb_apps/${app}:runAggregationQuery?key=${apiKey}`,
		{
			method: 'POST',
			body: JSON.stringify({
				structuredAggregationQuery: {
					structuredQuery: {
						from: [{ collectionId: 'visitors' }],
						...(since && {
							where: {
								fieldFilter: {
									field: { fieldPath: 'seenAt' },
									op: 'GREATER_THAN_OR_EQUAL',
									value: { timestampValue: since },
								},
							},
						}),
					},
					aggregations: [{ alias: 'users', count: {} }],
				},
			}),
		},
	);

	if (!response.ok) throw new Error(`Users of ${app}: ${response.status}`);

	const [{ result }] = await response.json();

	return Number(result.aggregateFields.users.integerValue);
}

/** Made-up numbers to see the design on a developer's computer. The published site never shows them. */
function sampleUsers(): UsersBySlug {
	return Object.fromEntries(
		slugs.map((slug) => {
			const total = 400 + (seed(`${slug}:total`) % 9600);

			return [
				slug,
				{ total, week: Math.round((total * (2 + (seed(`${slug}:week`) % 14))) / 100) },
			];
		}),
	);
}

function seed(value: string): number {
	return [...value].reduce((total, char) => (total * 131 + char.charCodeAt(0)) % 100003, 17);
}
