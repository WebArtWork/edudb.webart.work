import type { BusinessSlug, Text } from './businesses.data';
import type { CategorySlug } from './edudb.data';

export interface BusinessRole {
	name: Text;
	does: Text;
	/** What to learn on EduDB for this role, the most useful category first. */
	categories: readonly CategorySlug[];
	/** `core`: the business can't open without it. `shared`: one person combines it or it is outsourced. */
	need: 'core' | 'shared';
	/** The role needs professional education; EduDB lessons are only a start. */
	education?: true;
}

export interface BusinessDetails {
	/** Businesses have no photos of their own yet: the category that lends its photo. */
	photo: CategorySlug;
	/** The usual legal form of a small business of this kind in Ukraine. */
	form: Text;
	/** The business itself needs a state licence. */
	licence?: Text;
	roles: readonly BusinessRole[];
}

const soleTrader: Text = { en: 'Usually a sole trader (ФОП)', ua: 'Зазвичай ФОП' };
const either: Text = {
	en: 'A sole trader (ФОП) or a company (ТОВ)',
	ua: 'ФОП або ТОВ',
};

/** One role; the English and Ukrainian texts stand next to each other. */
const role = (
	name: readonly [en: string, ua: string],
	does: readonly [en: string, ua: string],
	categories: readonly CategorySlug[],
	need: BusinessRole['need'] = 'core',
	education?: true,
): BusinessRole => ({
	name: { en: name[0], ua: name[1] },
	does: { en: does[0], ua: does[1] },
	categories,
	need,
	education,
});

const accountant = role(
	['Accountant', 'Бухгалтер'],
	[
		'Keeps the records, pays taxes and salaries, and files reports on time.',
		'Веде облік, сплачує податки й зарплати, вчасно подає звітність.',
	],
	['maths', 'business', 'informatics'],
	'shared',
);

const marketer = role(
	['Marketing specialist', 'Маркетолог'],
	[
		'Runs social networks and advertising, and finds out what brings customers.',
		'Веде соцмережі й рекламу, з’ясовує, що приводить клієнтів.',
	],
	['business', 'ukrainian', 'informatics'],
	'shared',
);

const cleaner = role(
	['Cleaner', 'Прибиральник'],
	[
		'Keeps the rooms clean and uses cleaning products safely.',
		'Підтримує чистоту й безпечно користується мийними засобами.',
	],
	['chemistry', 'biology'],
	'shared',
);

/** Every business of the list must be here: a missing one fails the build. */
export const businessRoles: Record<BusinessSlug, BusinessDetails> = {
	'coffee-shop': {
		photo: 'business',
		form: soleTrader,
		roles: [
			role(
				['Owner', 'Власник'],
				[
					'Chooses the place, counts the costs, sets prices and answers for the result.',
					'Обирає місце, рахує витрати, встановлює ціни й відповідає за результат.',
				],
				['business', 'maths', 'real-estate'],
			),
			role(
				['Barista', 'Бариста'],
				[
					'Makes coffee and other drinks, and sets the grind, the water and the milk.',
					'Готує каву й інші напої, налаштовує помел, воду й молоко.',
				],
				['cooking', 'chemistry', 'english'],
			),
			role(
				['Cashier', 'Касир'],
				[
					'Takes orders and payments, and closes the till at the end of the day.',
					'Приймає замовлення й оплату, закриває касу наприкінці дня.',
				],
				['maths', 'ukrainian', 'english'],
			),
			role(
				['Manager', 'Керуючий'],
				[
					'Plans shifts, trains new people and solves problems of guests.',
					'Складає графік змін, навчає новачків і вирішує питання гостей.',
				],
				['business', 'maths', 'ukrainian'],
				'shared',
			),
			role(
				['Pastry cook', 'Кондитер'],
				[
					'Makes desserts, sandwiches and pastries for the display.',
					'Готує десерти, сендвічі й випічку для вітрини.',
				],
				['cooking', 'chemistry', 'maths'],
				'shared',
			),
			role(
				['Purchasing manager', 'Закупівельник'],
				[
					'Orders beans, milk and cups, and watches stock and expiry dates.',
					'Замовляє зерно, молоко й стакани, стежить за запасами й термінами.',
				],
				['maths', 'business'],
				'shared',
			),
			accountant,
			marketer,
			cleaner,
		],
	},
	restaurant: {
		photo: 'cooking',
		form: either,
		roles: [
			role(
				['Owner', 'Власник'],
				[
					'Decides on the concept, the place, the budget and the team.',
					'Визначає концепцію, місце, бюджет і команду.',
				],
				['business', 'maths', 'real-estate'],
			),
			role(
				['Head chef', 'Шеф-кухар'],
				[
					'Creates the menu, counts the cost of dishes and leads the kitchen.',
					'Створює меню, рахує собівартість страв і керує кухнею.',
				],
				['cooking', 'maths', 'chemistry'],
			),
			role(
				['Cook', 'Кухар'],
				[
					'Prepares dishes by the recipe and keeps food safe.',
					'Готує страви за рецептурою й дбає про безпечність продуктів.',
				],
				['cooking', 'chemistry', 'biology'],
			),
			role(
				['Waiter', 'Офіціант'],
				[
					'Welcomes guests, explains the menu and brings the bill.',
					'Зустрічає гостей, розповідає про меню й приносить рахунок.',
				],
				['ukrainian', 'english', 'maths'],
			),
			role(
				['Administrator', 'Адміністратор'],
				[
					'Takes bookings, runs the dining room and helps in conflicts.',
					'Приймає бронювання, керує залою й допомагає в конфліктах.',
				],
				['business', 'ukrainian', 'english'],
			),
			role(
				['Bartender', 'Бармен'],
				[
					'Makes drinks and keeps count of the bar stock.',
					'Готує напої й веде облік запасів бару.',
				],
				['cooking', 'chemistry', 'maths'],
				'shared',
			),
			role(
				['Kitchen assistant', 'Помічник кухаря'],
				[
					'Washes and cuts vegetables, washes dishes and keeps the kitchen in order.',
					'Миє й нарізає овочі, миє посуд і підтримує порядок на кухні.',
				],
				['cooking', 'biology'],
				'shared',
			),
			accountant,
			marketer,
			cleaner,
		],
	},
	bakery: {
		photo: 'cooking',
		form: soleTrader,
		roles: [
			role(
				['Owner', 'Власник'],
				[
					'Plans what to bake, finds places to sell and counts the profit.',
					'Планує асортимент, шукає місця збуту й рахує прибуток.',
				],
				['business', 'maths'],
			),
			role(
				['Baker', 'Пекар'],
				[
					'Mixes dough, watches fermentation and bakes bread, often at night.',
					'Замішує тісто, стежить за бродінням і випікає хліб, часто вночі.',
				],
				['cooking', 'chemistry', 'maths'],
			),
			role(
				['Production technologist', 'Технолог'],
				[
					'Works out recipes and checks the quality of flour and bread.',
					'Розробляє рецептури, перевіряє якість борошна й хліба.',
				],
				['chemistry', 'biology', 'maths'],
				'shared',
			),
			role(
				['Pastry cook', 'Кондитер'],
				[
					'Makes cakes, buns and creams, and decorates orders.',
					'Готує торти, булочки й креми, оздоблює замовлення.',
				],
				['cooking', 'chemistry', 'maths'],
				'shared',
			),
			role(
				['Salesperson', 'Продавець'],
				[
					'Sells fresh bread, talks to customers and handles the till.',
					'Продає свіжий хліб, спілкується з покупцями й працює з касою.',
				],
				['maths', 'ukrainian'],
			),
			role(
				['Delivery driver', 'Водій-експедитор'],
				[
					'Takes bread to shops and cafés early in the morning.',
					'Рано-вранці розвозить хліб магазинами й кафе.',
				],
				['geography', 'maths'],
				'shared',
			),
			accountant,
			cleaner,
		],
	},
	'grocery-store': {
		photo: 'business',
		form: either,
		roles: [
			role(
				['Owner', 'Власник'],
				[
					'Chooses the place, the goods and the markup, and talks to suppliers.',
					'Обирає місце, товари й націнку, домовляється з постачальниками.',
				],
				['business', 'maths', 'real-estate'],
			),
			role(
				['Shop manager', 'Завідувач магазину'],
				[
					'Plans shifts, watches sales and answers for the goods.',
					'Планує зміни, стежить за продажами й відповідає за товар.',
				],
				['business', 'maths', 'ukrainian'],
			),
			role(
				['Salesperson', 'Продавець'],
				[
					'Helps customers, weighs goods and fills the shelves.',
					'Допомагає покупцям, зважує товар і викладає його на полиці.',
				],
				['ukrainian', 'maths'],
			),
			role(
				['Cashier', 'Касир'],
				[
					'Scans goods, takes payment and gives the receipt.',
					'Сканує товар, приймає оплату й видає чек.',
				],
				['maths', 'ukrainian'],
			),
			role(
				['Purchasing manager', 'Закупівельник'],
				[
					'Orders goods so that nothing runs out and little is thrown away.',
					'Замовляє товар так, щоб усього вистачало й мало списувалося.',
				],
				['maths', 'business'],
				'shared',
			),
			role(
				['Stock clerk', 'Комірник'],
				[
					'Receives deliveries, checks dates and keeps the storeroom in order.',
					'Приймає поставки, перевіряє терміни й підтримує лад на складі.',
				],
				['maths', 'informatics'],
				'shared',
			),
			accountant,
			cleaner,
		],
	},
	'online-store': {
		photo: 'informatics',
		form: soleTrader,
		roles: [
			role(
				['Owner', 'Власник'],
				[
					'Chooses what to sell, sets prices and counts what is left after advertising.',
					'Обирає товар, встановлює ціни й рахує, що лишається після реклами.',
				],
				['business', 'maths'],
			),
			role(
				['Order manager', 'Менеджер із замовлень'],
				[
					'Answers customers, confirms orders and handles returns.',
					'Відповідає клієнтам, підтверджує замовлення й оформлює повернення.',
				],
				['ukrainian', 'business', 'informatics'],
			),
			role(
				['Content manager', 'Контент-менеджер'],
				[
					'Writes product descriptions and adds photos, prices and sizes.',
					'Пише описи товарів, додає фото, ціни й розміри.',
				],
				['ukrainian', 'informatics', 'english'],
			),
			role(
				['Packer', 'Пакувальник'],
				[
					'Collects and packs orders, and hands them to the delivery service.',
					'Збирає й пакує замовлення, передає їх службі доставки.',
				],
				['maths'],
			),
			role(
				['Advertising specialist', 'Таргетолог'],
				[
					'Sets up advertising and counts the price of every order.',
					'Налаштовує рекламу й рахує вартість кожного замовлення.',
				],
				['maths', 'business', 'informatics'],
				'shared',
			),
			role(
				['Web developer', 'Веброзробник'],
				[
					'Builds the site, connects payment and delivery, and fixes errors.',
					'Створює сайт, під’єднує оплату й доставку, виправляє помилки.',
				],
				['software', 'informatics', 'english'],
				'shared',
			),
			accountant,
		],
	},
	pharmacy: {
		photo: 'chemistry',
		form: either,
		licence: {
			en: 'Selling medicines needs a state licence.',
			ua: 'Для торгівлі ліками потрібна державна ліцензія.',
		},
		roles: [
			role(
				['Owner', 'Власник'],
				[
					'Gets the licence, finds the place and answers for the finances.',
					'Отримує ліцензію, знаходить приміщення й відповідає за фінанси.',
				],
				['business', 'maths', 'real-estate'],
			),
			role(
				['Head of the pharmacy', 'Завідувач аптеки'],
				[
					'Organises the work and answers for the quality and storage of medicines.',
					'Організовує роботу, відповідає за якість і зберігання ліків.',
				],
				['medicine', 'chemistry', 'business'],
				'core',
				true,
			),
			role(
				['Pharmacist', 'Фармацевт'],
				[
					'Dispenses medicines, reads prescriptions and explains how to take them.',
					'Відпускає ліки, читає рецепти й пояснює, як їх приймати.',
				],
				['chemistry', 'medicine', 'biology'],
				'core',
				true,
			),
			role(
				['Stock clerk', 'Комірник'],
				[
					'Receives deliveries and checks batches, dates and temperature.',
					'Приймає поставки, перевіряє серії, терміни й температуру.',
				],
				['maths', 'chemistry', 'informatics'],
				'shared',
			),
			accountant,
			cleaner,
		],
	},
	'flower-shop': {
		photo: 'biology',
		form: soleTrader,
		roles: [
			role(
				['Owner', 'Власник'],
				[
					'Plans purchases for holidays and ordinary days, and sets prices.',
					'Планує закупівлі на свята й будні, встановлює ціни.',
				],
				['business', 'maths'],
			),
			role(
				['Florist', 'Флорист'],
				[
					'Makes bouquets, cares for flowers and helps to choose.',
					'Складає букети, доглядає за квітами й допомагає з вибором.',
				],
				['biology', 'chemistry', 'ukrainian'],
			),
			role(
				['Salesperson', 'Продавець'],
				[
					'Takes orders in the shop, by phone and online.',
					'Приймає замовлення в магазині, телефоном і онлайн.',
				],
				['ukrainian', 'maths', 'english'],
				'shared',
			),
			role(
				['Purchasing manager', 'Закупівельник'],
				[
					'Finds growers and suppliers, and checks that flowers are fresh.',
					'Шукає виробників і постачальників, перевіряє свіжість квітів.',
				],
				['maths', 'geography', 'english'],
				'shared',
			),
			role(
				['Courier', 'Кур’єр'],
				[
					'Delivers bouquets carefully and at the right time.',
					'Обережно й вчасно доставляє букети.',
				],
				['geography', 'ukrainian'],
				'shared',
			),
			accountant,
			marketer,
		],
	},
	'beauty-salon': {
		photo: 'chemistry',
		form: soleTrader,
		roles: [
			role(
				['Owner', 'Власник'],
				[
					'Finds the place and the masters, sets prices and watches the costs.',
					'Знаходить приміщення й майстрів, встановлює ціни, стежить за витратами.',
				],
				['business', 'maths', 'real-estate'],
			),
			role(
				['Hairdresser or barber', 'Перукар або барбер'],
				[
					'Cuts, colours and styles hair, and advises on care.',
					'Стриже, фарбує й укладає волосся, радить догляд.',
				],
				['chemistry', 'biology', 'ukrainian'],
			),
			role(
				['Nail technician', 'Майстер манікюру'],
				[
					'Does manicures and sterilises the tools.',
					'Робить манікюр і стерилізує інструменти.',
				],
				['biology', 'chemistry'],
			),
			role(
				['Beautician', 'Косметик'],
				[
					'Cares for skin and chooses products for its type.',
					'Доглядає за шкірою й добирає засоби за її типом.',
				],
				['biology', 'chemistry', 'medicine'],
				'shared',
			),
			role(
				['Administrator', 'Адміністратор'],
				[
					'Books appointments, welcomes clients and takes payment.',
					'Записує клієнтів, зустрічає їх і приймає оплату.',
				],
				['ukrainian', 'business', 'informatics'],
				'shared',
			),
			accountant,
			marketer,
			cleaner,
		],
	},
	'dental-clinic': {
		photo: 'medicine',
		form: either,
		licence: {
			en: 'Medical practice needs a state licence.',
			ua: 'Для медичної практики потрібна державна ліцензія.',
		},
		roles: [
			role(
				['Owner', 'Власник'],
				[
					'Gets the licence, buys equipment and plans the budget.',
					'Отримує ліцензію, купує обладнання й планує бюджет.',
				],
				['business', 'maths', 'medicine'],
			),
			role(
				['Dentist', 'Лікар-стоматолог'],
				[
					'Examines patients, treats teeth and explains the treatment plan.',
					'Оглядає пацієнтів, лікує зуби й пояснює план лікування.',
				],
				['medicine', 'biology', 'chemistry'],
				'core',
				true,
			),
			role(
				['Dental nurse', 'Медична сестра'],
				[
					'Helps the dentist and sterilises the instruments.',
					'Допомагає лікарю й стерилізує інструменти.',
				],
				['medicine', 'biology', 'chemistry'],
				'core',
				true,
			),
			role(
				['Administrator', 'Адміністратор'],
				[
					'Books visits, keeps documents in order and takes payment.',
					'Записує на прийом, веде документи й приймає оплату.',
				],
				['ukrainian', 'business', 'informatics'],
			),
			role(
				['Dental technician', 'Зубний технік'],
				[
					'Makes crowns and dentures, often in a separate laboratory.',
					'Виготовляє коронки й протези, часто в окремій лабораторії.',
				],
				['chemistry', 'physics', 'medicine'],
				'shared',
				true,
			),
			accountant,
			marketer,
			cleaner,
		],
	},
	'veterinary-clinic': {
		photo: 'biology',
		form: soleTrader,
		licence: {
			en: 'Veterinary practice needs a state licence.',
			ua: 'Для ветеринарної практики потрібна державна ліцензія.',
		},
		roles: [
			role(
				['Owner', 'Власник'],
				[
					'Gets the licence, equips the clinic and plans the budget.',
					'Отримує ліцензію, облаштовує клініку й планує бюджет.',
				],
				['business', 'maths', 'biology'],
			),
			role(
				['Veterinarian', 'Лікар ветеринарної медицини'],
				[
					'Examines animals, treats them, vaccinates and operates.',
					'Оглядає тварин, лікує, вакцинує й оперує.',
				],
				['biology', 'medicine', 'chemistry'],
				'core',
				true,
			),
			role(
				['Veterinary assistant', 'Асистент ветеринара'],
				[
					'Holds and calms animals, and prepares instruments and tests.',
					'Тримає й заспокоює тварин, готує інструменти й аналізи.',
				],
				['biology', 'medicine', 'chemistry'],
			),
			role(
				['Administrator', 'Адміністратор'],
				[
					'Books visits, talks to owners and sells food and medicines.',
					'Записує на прийом, спілкується з власниками, продає корми й препарати.',
				],
				['ukrainian', 'business', 'maths'],
				'shared',
			),
			role(
				['Groomer', 'Грумер'],
				[
					'Washes and cuts animals, and notices skin problems.',
					'Миє й стриже тварин, помічає проблеми зі шкірою.',
				],
				['biology', 'chemistry'],
				'shared',
			),
			accountant,
			cleaner,
		],
	},
	gym: {
		photo: 'fitness',
		form: soleTrader,
		roles: [
			role(
				['Owner', 'Власник'],
				[
					'Finds the place, buys equipment and sets membership prices.',
					'Знаходить приміщення, купує тренажери, встановлює ціни абонементів.',
				],
				['business', 'maths', 'real-estate'],
			),
			role(
				['Trainer', 'Тренер'],
				[
					'Shows the technique, makes training plans and watches safety.',
					'Показує техніку, складає програми тренувань і стежить за безпекою.',
				],
				['fitness', 'biology', 'medicine'],
			),
			role(
				['Administrator', 'Адміністратор'],
				[
					'Welcomes visitors, sells memberships and answers questions.',
					'Зустрічає відвідувачів, продає абонементи й відповідає на питання.',
				],
				['ukrainian', 'business', 'maths'],
			),
			role(
				['Group class instructor', 'Інструктор групових занять'],
				[
					'Runs yoga, stretching or strength classes on a timetable.',
					'Проводить йогу, розтяжку або силові заняття за розкладом.',
				],
				['fitness', 'biology'],
				'shared',
			),
			role(
				['Nutrition adviser', 'Консультант із харчування'],
				[
					'Helps to build healthy eating habits; illness is for a doctor.',
					'Допомагає налагодити здорове харчування; із хворобами скеровує до лікаря.',
				],
				['biology', 'fitness', 'cooking'],
				'shared',
			),
			role(
				['Equipment technician', 'Технік з обладнання'],
				['Checks and repairs the training machines.', 'Перевіряє й ремонтує тренажери.'],
				['physics', 'maths'],
				'shared',
			),
			accountant,
			marketer,
			cleaner,
		],
	},
	'car-service': {
		photo: 'physics',
		form: soleTrader,
		roles: [
			role(
				['Owner', 'Власник'],
				[
					'Equips the workshop, finds mechanics and sets the prices of work.',
					'Облаштовує майстерню, знаходить майстрів і встановлює ціни на роботи.',
				],
				['business', 'maths', 'physics'],
			),
			role(
				['Car mechanic', 'Автослюсар'],
				[
					'Repairs the engine, brakes and suspension, and does maintenance.',
					'Ремонтує двигун, гальма й ходову, проводить техобслуговування.',
				],
				['physics', 'maths', 'chemistry'],
			),
			role(
				['Car electrician', 'Автоелектрик'],
				[
					'Finds faults in wiring, electronics and batteries.',
					'Шукає несправності проводки, електроніки й акумуляторів.',
				],
				['physics', 'informatics', 'english'],
			),
			role(
				['Service adviser', 'Майстер-приймальник'],
				[
					'Receives the car, explains the repair and agrees the price.',
					'Приймає авто, пояснює ремонт і погоджує вартість.',
				],
				['ukrainian', 'business', 'maths'],
			),
			role(
				['Parts manager', 'Менеджер із запчастин'],
				[
					'Finds parts by the car code and orders them, often from abroad.',
					'Добирає запчастини за кодом авто й замовляє їх, часто з-за кордону.',
				],
				['informatics', 'english', 'maths'],
				'shared',
			),
			role(
				['Body painter', 'Автомаляр'],
				[
					'Prepares the surface, matches the colour and paints the body.',
					'Готує поверхню, добирає колір і фарбує кузов.',
				],
				['chemistry', 'physics'],
				'shared',
			),
			accountant,
			cleaner,
		],
	},
	'delivery-service': {
		photo: 'geography',
		form: either,
		roles: [
			role(
				['Owner', 'Власник'],
				[
					'Chooses the area and the prices, and signs contracts with shops.',
					'Обирає район і тарифи, укладає договори з магазинами.',
				],
				['business', 'maths', 'geography'],
			),
			role(
				['Dispatcher', 'Диспетчер'],
				[
					'Hands out orders, plans routes and helps when plans change.',
					'Розподіляє замовлення, планує маршрути й допомагає, коли плани змінюються.',
				],
				['geography', 'maths', 'informatics'],
			),
			role(
				['Courier', 'Кур’єр'],
				[
					'Brings parcels to the door on foot, by bike or by scooter.',
					'Приносить посилки до дверей пішки, велосипедом або скутером.',
				],
				['geography', 'fitness', 'ukrainian'],
			),
			role(
				['Driver', 'Водій'],
				[
					'Carries cargo, looks after the vehicle and keeps the documents.',
					'Перевозить вантажі, доглядає за авто й веде документи.',
				],
				['geography', 'physics', 'maths'],
			),
			role(
				['Branch operator', 'Оператор відділення'],
				['Accepts, weighs and hands out parcels.', 'Приймає, зважує й видає посилки.'],
				['maths', 'ukrainian', 'informatics'],
				'shared',
			),
			role(
				['Vehicle mechanic', 'Механік'],
				[
					'Keeps cars, scooters and bikes in working order.',
					'Підтримує авто, скутери й велосипеди справними.',
				],
				['physics', 'maths'],
				'shared',
			),
			accountant,
			marketer,
		],
	},
	'accounting-firm': {
		photo: 'business',
		form: either,
		roles: [
			role(
				['Owner', 'Власник'],
				[
					'Finds clients, agrees on prices and answers for the quality.',
					'Знаходить клієнтів, погоджує ціни й відповідає за якість.',
				],
				['business', 'maths', 'ukrainian'],
			),
			role(
				['Chief accountant', 'Головний бухгалтер'],
				[
					'Checks reports, follows changes in the law and advises clients.',
					'Перевіряє звітність, стежить за змінами в законах і консультує клієнтів.',
				],
				['maths', 'business', 'ukrainian'],
			),
			role(
				['Accountant', 'Бухгалтер'],
				[
					'Keeps the records of several clients and files their reports.',
					'Веде облік кількох клієнтів і подає їхню звітність.',
				],
				['maths', 'informatics', 'business'],
			),
			role(
				['Payroll specialist', 'Спеціаліст із зарплати й кадрів'],
				[
					'Works out salaries and holidays, and prepares staff documents.',
					'Рахує зарплати й відпустки, готує кадрові документи.',
				],
				['maths', 'ukrainian', 'informatics'],
				'shared',
			),
			role(
				['Lawyer', 'Юрист'],
				[
					'Prepares contracts and helps with checks and disputes.',
					'Готує договори, допомагає з перевірками та спорами.',
				],
				['ukrainian', 'business', 'history'],
				'shared',
				true,
			),
			marketer,
		],
	},
	'real-estate-agency': {
		photo: 'real-estate',
		form: either,
		roles: [
			role(
				['Owner', 'Власник'],
				[
					'Builds the team, sets the commission and protects the good name.',
					'Збирає команду, встановлює комісію й дбає про репутацію.',
				],
				['business', 'real-estate', 'maths'],
			),
			role(
				['Realtor', 'Рієлтор'],
				[
					'Shows homes, helps with the choice and leads the deal to the notary.',
					'Показує житло, допомагає з вибором і веде угоду до нотаріуса.',
				],
				['real-estate', 'ukrainian', 'business'],
			),
			role(
				['Listings manager', 'Менеджер бази об’єктів'],
				[
					'Checks homes and adds honest photos and descriptions.',
					'Перевіряє об’єкти, додає чесні фото й описи.',
				],
				['informatics', 'ukrainian', 'real-estate'],
				'shared',
			),
			role(
				['Lawyer', 'Юрист'],
				[
					'Checks the documents of the property and prepares contracts.',
					'Перевіряє документи на нерухомість і готує договори.',
				],
				['real-estate', 'ukrainian', 'business'],
				'shared',
				true,
			),
			role(
				['Property valuer', 'Оцінювач майна'],
				[
					'Works out the value of a home for a sale or a loan.',
					'Визначає вартість житла для продажу або кредиту.',
				],
				['maths', 'real-estate', 'geography'],
				'shared',
				true,
			),
			accountant,
			marketer,
		],
	},
	hotel: {
		photo: 'real-estate',
		form: either,
		roles: [
			role(
				['Owner', 'Власник'],
				[
					'Plans the budget for the season, sets prices and develops the place.',
					'Планує бюджет на сезон, встановлює ціни й розвиває заклад.',
				],
				['business', 'maths', 'real-estate'],
			),
			role(
				['Receptionist', 'Адміністратор рецепції'],
				[
					'Welcomes guests, handles bookings and answers questions.',
					'Зустрічає гостей, оформлює бронювання й відповідає на питання.',
				],
				['english', 'ukrainian', 'polish'],
			),
			role(
				['Housekeeper', 'Покоївка'],
				[
					'Cleans rooms, changes linen and reports what is broken.',
					'Прибирає номери, змінює білизну й повідомляє про поломки.',
				],
				['chemistry', 'biology'],
			),
			role(
				['Cook', 'Кухар'],
				[
					'Prepares breakfasts and local dishes for guests.',
					'Готує сніданки й місцеві страви для гостей.',
				],
				['cooking', 'chemistry', 'maths'],
				'shared',
			),
			role(
				['Guide', 'Екскурсовод'],
				[
					'Shows the area and tells its history.',
					'Показує місцевість і розповідає її історію.',
				],
				['history', 'geography', 'english'],
				'shared',
			),
			role(
				['Maintenance worker', 'Майстер з обслуговування'],
				[
					'Repairs furniture, plumbing and heating, and checks the generator.',
					'Ремонтує меблі, сантехніку й опалення, перевіряє генератор.',
				],
				['physics', 'maths'],
				'shared',
			),
			accountant,
			marketer,
		],
	},
	'construction-company': {
		photo: 'real-estate',
		form: either,
		roles: [
			role(
				['Owner', 'Власник'],
				[
					'Finds orders, signs contracts and answers for dates and money.',
					'Знаходить замовлення, укладає договори, відповідає за строки й гроші.',
				],
				['business', 'maths', 'real-estate'],
			),
			role(
				['Site manager', 'Виконроб'],
				[
					'Plans the work, reads drawings and watches quality and safety.',
					'Планує роботи, читає креслення, стежить за якістю й безпекою.',
				],
				['physics', 'maths', 'business'],
			),
			role(
				['Bricklayer', 'Муляр'],
				[
					'Lays walls, checks levels and mixes mortar.',
					'Кладе стіни, перевіряє рівень і готує розчин.',
				],
				['maths', 'physics', 'chemistry'],
			),
			role(
				['Finisher', 'Оздоблювальник'],
				[
					'Plasters, tiles and paints, and counts materials.',
					'Штукатурить, кладе плитку, фарбує й рахує матеріали.',
				],
				['maths', 'chemistry'],
			),
			role(
				['Electrician', 'Електрик'],
				[
					'Installs wiring and protection, and works by the safety rules.',
					'Прокладає проводку й захист, працює за правилами безпеки.',
				],
				['physics', 'maths'],
				'core',
				true,
			),
			role(
				['Plumber', 'Сантехнік'],
				[
					'Installs water pipes, heating and drains.',
					'Монтує водопровід, опалення й каналізацію.',
				],
				['physics', 'maths'],
			),
			role(
				['Architect', 'Архітектор'],
				[
					'Designs the building and prepares the drawings.',
					'Проєктує будівлю й готує креслення.',
				],
				['maths', 'physics', 'history'],
				'shared',
				true,
			),
			role(
				['Cost estimator', 'Кошторисник'],
				[
					'Counts the cost of materials and work before the start.',
					'Рахує вартість матеріалів і робіт до початку.',
				],
				['maths', 'informatics', 'business'],
				'shared',
			),
			accountant,
		],
	},
	'solar-installation': {
		photo: 'physics',
		form: either,
		roles: [
			role(
				['Owner', 'Власник'],
				[
					'Chooses suppliers, sets prices and answers for the guarantee.',
					'Обирає постачальників, встановлює ціни й відповідає за гарантію.',
				],
				['business', 'maths', 'physics'],
			),
			role(
				['Power system designer', 'Проєктувальник систем живлення'],
				[
					'Works out the number of panels, the batteries and the angle to the sun.',
					'Розраховує кількість панелей, акумулятори й кут до сонця.',
				],
				['physics', 'maths', 'geography'],
				'core',
				true,
			),
			role(
				['Electrician', 'Електромонтажник'],
				[
					'Connects panels, inverters, batteries and generators safely.',
					'Безпечно під’єднує панелі, інвертори, акумулятори й генератори.',
				],
				['physics', 'maths'],
				'core',
				true,
			),
			role(
				['Panel installer', 'Монтажник'],
				[
					'Fixes the frames and panels on the roof or on the ground.',
					'Кріпить каркаси й панелі на даху або на землі.',
				],
				['physics', 'maths', 'fitness'],
			),
			role(
				['Sales consultant', 'Менеджер із продажу'],
				[
					'Finds out what the client needs and explains the calculation.',
					'З’ясовує потреби клієнта й пояснює розрахунок.',
				],
				['business', 'physics', 'ukrainian'],
				'shared',
			),
			role(
				['Service technician', 'Сервісний технік'],
				[
					'Watches the system remotely, and finds and repairs faults.',
					'Дистанційно стежить за системою, знаходить і усуває несправності.',
				],
				['physics', 'informatics', 'chemistry'],
				'shared',
			),
			accountant,
			marketer,
		],
	},
	'furniture-workshop': {
		photo: 'maths',
		form: soleTrader,
		roles: [
			role(
				['Owner', 'Власник'],
				[
					'Finds orders, counts the cost and agrees dates with clients.',
					'Знаходить замовлення, рахує собівартість і погоджує строки.',
				],
				['business', 'maths'],
			),
			role(
				['Furniture designer', 'Конструктор меблів'],
				[
					'Measures the room and makes a 3D model and a list of parts.',
					'Робить заміри, створює 3D-модель і перелік деталей.',
				],
				['maths', 'informatics', 'physics'],
			),
			role(
				['Joiner', 'Столяр'],
				[
					'Cuts and joins wood, and works safely with machines.',
					'Розкроює й з’єднує дерево, безпечно працює на верстатах.',
				],
				['maths', 'physics', 'biology'],
			),
			role(
				['Furniture assembler', 'Збирач меблів'],
				[
					'Delivers, assembles and adjusts furniture at the client’s home.',
					'Привозить, збирає й регулює меблі в клієнта.',
				],
				['physics', 'maths', 'ukrainian'],
			),
			role(
				['Machine operator', 'Оператор верстата з ЧПК'],
				[
					'Prepares the program and cuts parts on a computer-controlled machine.',
					'Готує програму й вирізає деталі на верстаті з комп’ютерним керуванням.',
				],
				['informatics', 'maths', 'physics'],
				'shared',
			),
			role(
				['Finisher', 'Лакувальник'],
				[
					'Sands, paints and varnishes, and protects the lungs and skin.',
					'Шліфує, фарбує й лакує, захищає дихання й шкіру.',
				],
				['chemistry', 'biology'],
				'shared',
			),
			accountant,
			marketer,
		],
	},
	'sewing-workshop': {
		photo: 'maths',
		form: soleTrader,
		roles: [
			role(
				['Owner', 'Власник'],
				[
					'Finds orders, buys fabric and counts the cost of every item.',
					'Знаходить замовлення, купує тканину й рахує собівартість виробу.',
				],
				['business', 'maths'],
			),
			role(
				['Pattern maker', 'Конструктор одягу'],
				[
					'Turns a sketch and measurements into patterns of all sizes.',
					'Перетворює ескіз і мірки на лекала всіх розмірів.',
				],
				['maths', 'informatics'],
			),
			role(
				['Cutter', 'Розкрійник'],
				[
					'Lays out the patterns so that little fabric is wasted, and cuts.',
					'Розкладає лекала так, щоб тканини йшло менше, і розкроює.',
				],
				['maths'],
			),
			role(
				['Seamstress or tailor', 'Швачка або кравець'],
				[
					'Sews clothes, does fittings and repairs.',
					'Шиє одяг, проводить примірки й ремонтує речі.',
				],
				['maths', 'physics'],
			),
			role(
				['Fashion designer', 'Дизайнер одягу'],
				[
					'Invents models and chooses fabrics and colours.',
					'Вигадує моделі, добирає тканини й кольори.',
				],
				['history', 'chemistry', 'informatics'],
				'shared',
			),
			role(
				['Sewing machine mechanic', 'Механік швейного обладнання'],
				['Adjusts and repairs the machines.', 'Налаштовує й ремонтує машини.'],
				['physics', 'maths'],
				'shared',
			),
			accountant,
			marketer,
		],
	},
	farm: {
		photo: 'biology',
		form: {
			en: 'A farm enterprise (ФГ) or a sole trader (ФОП)',
			ua: 'Фермерське господарство (ФГ) або ФОП',
		},
		roles: [
			role(
				['Farmer, owner', 'Фермер, власник'],
				[
					'Chooses crops and animals, rents land and sells the harvest.',
					'Обирає культури й тварин, орендує землю й продає врожай.',
				],
				['business', 'biology', 'geography'],
			),
			role(
				['Agronomist', 'Агроном'],
				[
					'Plans sowing, checks the soil and protects plants.',
					'Планує посів, перевіряє ґрунт і захищає рослини.',
				],
				['biology', 'chemistry', 'geography'],
			),
			role(
				['Tractor driver', 'Тракторист-машиніст'],
				[
					'Ploughs, sows and harvests, and looks after the machines.',
					'Оре, сіє й збирає врожай, доглядає за технікою.',
				],
				['physics', 'geography', 'informatics'],
			),
			role(
				['Farm worker', 'Працівник ферми'],
				[
					'Cares for plants or animals every day.',
					'Щодня доглядає за рослинами або тваринами.',
				],
				['biology', 'fitness'],
			),
			role(
				['Machinery mechanic', 'Механік сільгосптехніки'],
				[
					'Prepares tractors and harvesters for the season and repairs them.',
					'Готує трактори й комбайни до сезону та ремонтує їх.',
				],
				['physics', 'maths'],
				'shared',
			),
			role(
				['Veterinarian', 'Лікар ветеринарної медицини'],
				['Vaccinates and treats livestock.', 'Вакцинує й лікує худобу.'],
				['biology', 'medicine', 'chemistry'],
				'shared',
				true,
			),
			role(
				['Drone operator', 'Оператор дрона'],
				[
					'Surveys and sprays fields from the air where flights are allowed.',
					'Оглядає й обприскує поля з повітря там, де польоти дозволені.',
				],
				['informatics', 'physics', 'geography'],
				'shared',
			),
			accountant,
		],
	},
	'software-company': {
		photo: 'software',
		form: either,
		roles: [
			role(
				['Owner', 'Власник'],
				[
					'Finds clients or an idea for a product, and plans the money.',
					'Знаходить клієнтів або ідею продукту й планує гроші.',
				],
				['business', 'english', 'maths'],
			),
			role(
				['Developer', 'Розробник'],
				[
					'Writes and improves the code of websites and apps.',
					'Пише й покращує код сайтів і застосунків.',
				],
				['software', 'informatics', 'english'],
			),
			role(
				['Designer', 'UI/UX-дизайнер'],
				[
					'Draws screens and checks that people understand them.',
					'Малює екрани й перевіряє, чи зрозумілі вони людям.',
				],
				['informatics', 'software', 'english'],
			),
			role(
				['Tester', 'Тестувальник'],
				[
					'Looks for errors before users find them.',
					'Шукає помилки раніше, ніж їх знайдуть користувачі.',
				],
				['informatics', 'software', 'chess'],
			),
			role(
				['Project manager', 'Менеджер проєктів'],
				[
					'Plans tasks and dates, and keeps in touch with the client.',
					'Планує завдання й строки, тримає зв’язок із клієнтом.',
				],
				['business', 'english', 'ukrainian'],
				'shared',
			),
			role(
				['Systems administrator', 'Системний адміністратор'],
				[
					'Looks after servers, access and backups.',
					'Дбає про сервери, доступи й резервні копії.',
				],
				['informatics', 'software', 'english'],
				'shared',
			),
			role(
				['Recruiter', 'Рекрутер'],
				[
					'Finds new people and holds the first interview.',
					'Знаходить нових людей і проводить першу співбесіду.',
				],
				['ukrainian', 'english', 'business'],
				'shared',
			),
			accountant,
			marketer,
		],
	},
	'language-school': {
		photo: 'english',
		form: soleTrader,
		roles: [
			role(
				['Owner', 'Власник'],
				[
					'Chooses the courses, finds teachers and sets prices.',
					'Обирає курси, знаходить викладачів і встановлює ціни.',
				],
				['business', 'maths', 'english'],
			),
			role(
				['Language teacher', 'Викладач мови'],
				[
					'Prepares lessons, practises speaking and checks progress.',
					'Готує уроки, розвиває мовлення й перевіряє поступ.',
				],
				['english', 'german', 'polish', 'french', 'spanish', 'ukrainian'],
			),
			role(
				['Administrator', 'Адміністратор'],
				[
					'Makes the timetable, signs up students and talks to parents.',
					'Складає розклад, записує учнів і спілкується з батьками.',
				],
				['ukrainian', 'business', 'informatics'],
			),
			role(
				['Course methodologist', 'Методист'],
				[
					'Builds the course programme and helps teachers.',
					'Створює програму курсів і допомагає викладачам.',
				],
				['english', 'ukrainian', 'informatics'],
				'shared',
			),
			role(
				['Translator', 'Перекладач'],
				[
					'Translates texts and documents as an extra service.',
					'Перекладає тексти й документи як додаткова послуга.',
				],
				['english', 'german', 'polish', 'ukrainian'],
				'shared',
			),
			accountant,
			marketer,
			cleaner,
		],
	},
	'learning-centre': {
		photo: 'maths',
		form: soleTrader,
		roles: [
			role(
				['Owner', 'Власник'],
				[
					'Chooses the subjects, finds the place and teachers, and plans the budget.',
					'Обирає предмети, знаходить приміщення й викладачів, планує бюджет.',
				],
				['business', 'maths', 'real-estate'],
			),
			role(
				['Maths and science tutor', 'Викладач точних і природничих наук'],
				[
					'Explains hard topics and prepares students for the national exam.',
					'Пояснює складні теми й готує до НМТ.',
				],
				['maths', 'physics', 'chemistry', 'biology', 'astronomy'],
			),
			role(
				['Humanities tutor', 'Викладач гуманітарних предметів'],
				[
					'Works on language, literature, history and geography for the exam.',
					'Працює над мовою, літературою, історією й географією до НМТ.',
				],
				['ukrainian', 'ukrainian-literature', 'history', 'geography', 'english'],
			),
			role(
				['Administrator', 'Адміністратор'],
				[
					'Makes the timetable, keeps attendance and talks to parents.',
					'Складає розклад, веде відвідування й спілкується з батьками.',
				],
				['ukrainian', 'business', 'informatics'],
			),
			role(
				['Club leader', 'Керівник гуртка'],
				[
					'Runs a chess, programming or astronomy club.',
					'Веде гурток шахів, програмування або астрономії.',
				],
				['chess', 'informatics', 'astronomy', 'software'],
				'shared',
			),
			role(
				['Child psychologist', 'Дитячий психолог'],
				[
					'Helps children with stress before exams.',
					'Допомагає дітям долати стрес перед іспитами.',
				],
				['biology', 'medicine', 'ukrainian'],
				'shared',
				true,
			),
			accountant,
			marketer,
			cleaner,
		],
	},
};
