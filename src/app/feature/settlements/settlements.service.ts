import { Service } from '@angular/core';

/** A community (громада): its name as an adjective, then its towns, settlements and villages, divided by `;`. */
type StoredCommunity = [name: string, towns: string, settlements: string, villages: string];

export interface Community {
	/** An adjective, "Козятинська". Empty in Kyiv and Sevastopol. */
	name: string;
	towns: string[];
	settlements: string[];
	villages: string[];
}

/** The smaller towns and the villages of Ukraine, by the city they belong to. The names are in Ukrainian. */
@Service()
export class SettlementsService {
	/** By the names of `cities`. About 150 kB, so only the page that shows them asks for it. */
	async load(): Promise<Map<string, Community[]>> {
		const response = await fetch('/data/settlements.json');

		if (!response.ok) throw new Error(`No list of settlements: ${response.status}.`);

		const stored = (await response.json()) as Record<string, StoredCommunity[]>;
		const list = (names: string) => (names ? names.split(';') : []);

		return new Map(
			Object.entries(stored).map(([city, communities]) => [
				city,
				communities.map(([name, towns, settlements, villages]) => ({
					name,
					towns: list(towns),
					settlements: list(settlements),
					villages: list(villages),
				})),
			]),
		);
	}
}
