/** Without case, spaces, dashes and the different apostrophes, so "камянець подільський" is found. */
export function searchText(text: string): string {
	return text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
}
