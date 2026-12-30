/**
 * Without case, spaces, dashes and the different apostrophes, so "камянець подільський" is found. The
 * apostrophe U+02BC counts as a letter, so it is named.
 */
export function searchText(text: string): string {
	return text.toLowerCase().replace(/[^\p{L}\p{N}]|\u02BC/gu, '');
}
