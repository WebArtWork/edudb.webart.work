const letters: Record<string, string> = {
	а: 'a',
	б: 'b',
	в: 'v',
	г: 'h',
	ґ: 'g',
	д: 'd',
	е: 'e',
	є: 'ie',
	ж: 'zh',
	з: 'z',
	и: 'y',
	і: 'i',
	ї: 'i',
	й: 'i',
	к: 'k',
	л: 'l',
	м: 'm',
	н: 'n',
	о: 'o',
	п: 'p',
	р: 'r',
	с: 's',
	т: 't',
	у: 'u',
	ф: 'f',
	х: 'kh',
	ц: 'ts',
	ч: 'ch',
	ш: 'sh',
	щ: 'shch',
	ь: '',
	ю: 'iu',
	я: 'ia',
	'’': '',
};
const first: Record<string, string> = { є: 'ye', ї: 'yi', й: 'y', ю: 'yu', я: 'ya' };

/** A Ukrainian name in Latin letters, by the official rules (resolution 55 of 2010). */
export function latin(name: string): string {
	return name.replace(/\p{L}|’/gu, (letter, at: number) => {
		const small = letter.toLowerCase();
		const before = name[at - 1]?.toLowerCase() ?? '';
		const text =
			small === 'г' && before === 'з'
				? 'gh'
				: ((/[\p{L}’]/u.test(before) ? undefined : first[small]) ??
					letters[small] ??
					letter);

		return small === letter ? text : text.charAt(0).toUpperCase() + text.slice(1);
	});
}
