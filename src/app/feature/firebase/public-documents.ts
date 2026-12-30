import { environment } from '../../../environments/environment';

type StoredValue =
	| { stringValue: string }
	| { booleanValue: boolean }
	| { integerValue: string }
	| { doubleValue: number };

/**
 * Reads public documents through the REST API. Pages for visitors use it for a short list: the Firebase SDK would
 * bring App Check with it, and its reCAPTCHA alone is larger than the page. It sends no App Check token, so
 * it stops working if App Check is ever enforced for Firestore. Other kinds of fields are left out.
 */
export async function publicDocuments<T>(
	collection: string,
	where?: { field: string; value: string | boolean },
): Promise<(T & { id: string })[]> {
	const { apiKey, projectId } = environment.firebase;
	const response = await fetch(
		`https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:runQuery?key=${apiKey}`,
		{
			method: 'POST',
			body: JSON.stringify({
				structuredQuery: {
					from: [{ collectionId: collection }],
					...(where && {
						where: {
							fieldFilter: {
								field: { fieldPath: where.field },
								op: 'EQUAL',
								value:
									typeof where.value === 'string'
										? { stringValue: where.value }
										: { booleanValue: where.value },
							},
						},
					}),
				},
			}),
		},
	);

	if (!response.ok) throw new Error(`${collection}: ${response.status}`);

	const found = (await response.json()) as {
		document?: { name: string; fields?: Record<string, StoredValue> };
	}[];

	return found.flatMap(({ document }) =>
		document
			? [
					{
						...Object.fromEntries(
							Object.entries(document.fields ?? {}).flatMap(([name, value]) => {
								const read = readValue(value);

								return read === undefined ? [] : [[name, read]];
							}),
						),
						id: document.name.split('/').at(-1),
					} as T & { id: string },
				]
			: [],
	);
}

function readValue(value: StoredValue): string | number | boolean | undefined {
	if ('stringValue' in value) return value.stringValue;
	if ('booleanValue' in value) return value.booleanValue;
	if ('integerValue' in value) return Number(value.integerValue);
	if ('doubleValue' in value) return value.doubleValue;

	return undefined;
}
