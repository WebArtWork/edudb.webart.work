/** The cities of Ukraine offered in filters: every regional centre and the other large cities. */
export const cities: readonly string[] = [
	'Bila Tserkva',
	'Cherkasy',
	'Chernihiv',
	'Chernivtsi',
	'Dnipro',
	'Donetsk',
	'Ivano-Frankivsk',
	'Kamianets-Podilskyi',
	'Kharkiv',
	'Kherson',
	'Khmelnytskyi',
	'Kramatorsk',
	'Kremenchuk',
	'Kropyvnytskyi',
	'Kryvyi Rih',
	'Kyiv',
	'Luhansk',
	'Lutsk',
	'Lviv',
	'Mariupol',
	'Mykolaiv',
	'Odesa',
	'Poltava',
	'Rivne',
	'Sevastopol',
	'Simferopol',
	'Sumy',
	'Ternopil',
	'Uzhhorod',
	'Vinnytsia',
	'Zaporizhzhia',
	'Zhytomyr',
];

/** The same cities in Ukrainian, to recognise a name typed by hand in either language. */
const ukrainian: Record<string, string> = {
	'Bila Tserkva': 'Біла Церква',
	Cherkasy: 'Черкаси',
	Chernihiv: 'Чернігів',
	Chernivtsi: 'Чернівці',
	Dnipro: 'Дніпро',
	Donetsk: 'Донецьк',
	'Ivano-Frankivsk': 'Івано-Франківськ',
	'Kamianets-Podilskyi': 'Кам’янець-Подільський',
	Kharkiv: 'Харків',
	Kherson: 'Херсон',
	Khmelnytskyi: 'Хмельницький',
	Kramatorsk: 'Краматорськ',
	Kremenchuk: 'Кременчук',
	Kropyvnytskyi: 'Кропивницький',
	'Kryvyi Rih': 'Кривий Ріг',
	Kyiv: 'Київ',
	Luhansk: 'Луганськ',
	Lutsk: 'Луцьк',
	Lviv: 'Львів',
	Mariupol: 'Маріуполь',
	Mykolaiv: 'Миколаїв',
	Odesa: 'Одеса',
	Poltava: 'Полтава',
	Rivne: 'Рівне',
	Sevastopol: 'Севастополь',
	Simferopol: 'Сімферополь',
	Sumy: 'Суми',
	Ternopil: 'Тернопіль',
	Uzhhorod: 'Ужгород',
	Vinnytsia: 'Вінниця',
	Zaporizhzhia: 'Запоріжжя',
	Zhytomyr: 'Житомир',
};

const plain = (name: string) => name.trim().toLowerCase().replace(/[ʼ’`]/g, "'");

/** The name in `cities` for a name in English or Ukrainian. Another town stays as it is. */
export function cityName(text: string): string {
	const name = plain(text);

	return (
		cities.find((city) => plain(city) === name || plain(ukrainian[city]) === name) ??
		text.trim()
	);
}
