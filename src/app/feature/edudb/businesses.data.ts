/** A text in both languages of the site; a missing translation fails the build. */
export interface Text {
	en: string;
	ua: string;
}

export type BusinessGroup = 'food' | 'trade' | 'health' | 'services' | 'production' | 'knowledge';

/** A kind of business that is common in Ukraine. Its roles are in business-roles.data.ts. */
export interface Business {
	slug: string;
	group: BusinessGroup;
	name: Text;
	tagline: Text;
}

export const businessGroups: Record<BusinessGroup, Text> = {
	food: { en: 'Food', ua: 'Їжа' },
	trade: { en: 'Trade', ua: 'Торгівля' },
	health: { en: 'Beauty and health', ua: 'Краса і здоров’я' },
	services: { en: 'Services', ua: 'Послуги' },
	production: { en: 'Construction and production', ua: 'Будівництво і виробництво' },
	knowledge: { en: 'IT and education', ua: 'ІТ та освіта' },
};

/**
 * Static on purpose: the list is edited here, not in Firestore. The routes import this file, so keep
 * long texts out of it. The type of `businessRoles` asks for the roles of every slug.
 */
export const businesses = [
	{
		slug: 'coffee-shop',
		group: 'food',
		name: { en: 'Coffee shop', ua: 'Кав’ярня' },
		tagline: {
			en: 'Coffee, desserts and a place to meet.',
			ua: 'Кава, десерти й місце для зустрічей.',
		},
	},
	{
		slug: 'restaurant',
		group: 'food',
		name: { en: 'Restaurant or café', ua: 'Ресторан або кафе' },
		tagline: {
			en: 'A kitchen, a dining room and guests every day.',
			ua: 'Кухня, зала й гості щодня.',
		},
	},
	{
		slug: 'bakery',
		group: 'food',
		name: { en: 'Bakery', ua: 'Пекарня' },
		tagline: {
			en: 'Fresh bread and pastries from early morning.',
			ua: 'Свіжий хліб і випічка з самого ранку.',
		},
	},
	{
		slug: 'grocery-store',
		group: 'trade',
		name: { en: 'Grocery store', ua: 'Продуктовий магазин' },
		tagline: {
			en: 'Everyday food and goods close to home.',
			ua: 'Продукти й товари на щодень поруч із домом.',
		},
	},
	{
		slug: 'online-store',
		group: 'trade',
		name: { en: 'Online store', ua: 'Інтернет-магазин' },
		tagline: {
			en: 'Selling through a website, marketplaces and social networks.',
			ua: 'Продаж через сайт, маркетплейси й соцмережі.',
		},
	},
	{
		slug: 'pharmacy',
		group: 'trade',
		name: { en: 'Pharmacy', ua: 'Аптека' },
		tagline: {
			en: 'Medicines, health goods and careful advice.',
			ua: 'Ліки, товари для здоров’я й уважна консультація.',
		},
	},
	{
		slug: 'flower-shop',
		group: 'trade',
		name: { en: 'Flower shop', ua: 'Квітковий магазин' },
		tagline: {
			en: 'Bouquets, potted plants and decoration for events.',
			ua: 'Букети, вазони й оформлення подій.',
		},
	},
	{
		slug: 'beauty-salon',
		group: 'health',
		name: { en: 'Beauty salon or barbershop', ua: 'Салон краси або барбершоп' },
		tagline: {
			en: 'Haircuts, nails and skin care by appointment.',
			ua: 'Стрижки, манікюр і догляд за шкірою за записом.',
		},
	},
	{
		slug: 'dental-clinic',
		group: 'health',
		name: { en: 'Dental clinic', ua: 'Стоматологія' },
		tagline: {
			en: 'Treatment and prevention for healthy teeth.',
			ua: 'Лікування й профілактика для здорових зубів.',
		},
	},
	{
		slug: 'veterinary-clinic',
		group: 'health',
		name: { en: 'Veterinary clinic', ua: 'Ветеринарна клініка' },
		tagline: {
			en: 'Care for pets and farm animals.',
			ua: 'Допомога домашнім і свійським тваринам.',
		},
	},
	{
		slug: 'gym',
		group: 'health',
		name: { en: 'Gym', ua: 'Спортзал' },
		tagline: {
			en: 'Equipment, trainers and group classes.',
			ua: 'Тренажери, тренери й групові заняття.',
		},
	},
	{
		slug: 'car-service',
		group: 'services',
		name: { en: 'Car service', ua: 'СТО (автосервіс)' },
		tagline: {
			en: 'Diagnostics, maintenance and repair of cars.',
			ua: 'Діагностика, обслуговування й ремонт авто.',
		},
	},
	{
		slug: 'delivery-service',
		group: 'services',
		name: { en: 'Delivery service', ua: 'Служба доставки' },
		tagline: {
			en: 'Parcels, food and cargo, on time.',
			ua: 'Посилки, їжа й вантажі вчасно.',
		},
	},
	{
		slug: 'accounting-firm',
		group: 'services',
		name: { en: 'Accounting firm', ua: 'Бухгалтерські послуги' },
		tagline: {
			en: 'Records, reports and taxes for other businesses.',
			ua: 'Облік, звітність і податки для інших бізнесів.',
		},
	},
	{
		slug: 'real-estate-agency',
		group: 'services',
		name: { en: 'Real estate agency', ua: 'Агентство нерухомості' },
		tagline: {
			en: 'Helping people buy, sell and rent property.',
			ua: 'Допомога з купівлею, продажем і орендою житла.',
		},
	},
	{
		slug: 'hotel',
		group: 'services',
		name: { en: 'Hotel or green tourism homestead', ua: 'Готель або садиба зеленого туризму' },
		tagline: {
			en: 'A comfortable stay in the city or in the countryside.',
			ua: 'Затишний відпочинок у місті чи селі.',
		},
	},
	{
		slug: 'construction-company',
		group: 'production',
		name: { en: 'Construction and renovation', ua: 'Будівництво та ремонт' },
		tagline: {
			en: 'From apartment renovation to a new house.',
			ua: 'Від ремонту квартири до нового будинку.',
		},
	},
	{
		slug: 'solar-installation',
		group: 'production',
		name: {
			en: 'Solar panels and backup power',
			ua: 'Сонячні панелі та резервне живлення',
		},
		tagline: {
			en: 'Solar panels, batteries and generators for homes and companies.',
			ua: 'Сонячні панелі, акумулятори й генератори для дому та бізнесу.',
		},
	},
	{
		slug: 'furniture-workshop',
		group: 'production',
		name: { en: 'Furniture workshop', ua: 'Меблева майстерня' },
		tagline: {
			en: 'Kitchens, wardrobes and tables made to order.',
			ua: 'Кухні, шафи й столи на замовлення.',
		},
	},
	{
		slug: 'sewing-workshop',
		group: 'production',
		name: { en: 'Sewing workshop', ua: 'Швейна майстерня' },
		tagline: {
			en: 'Clothes, uniforms and repairs.',
			ua: 'Одяг, форма й ремонт речей.',
		},
	},
	{
		slug: 'farm',
		group: 'production',
		name: { en: 'Farm', ua: 'Фермерське господарство' },
		tagline: {
			en: 'Grain, vegetables, fruit or livestock.',
			ua: 'Зерно, овочі, фрукти або тваринництво.',
		},
	},
	{
		slug: 'software-company',
		group: 'knowledge',
		name: { en: 'Software company', ua: 'ІТ-компанія' },
		tagline: {
			en: 'Websites, apps and support for clients.',
			ua: 'Сайти, застосунки й підтримка для клієнтів.',
		},
	},
	{
		slug: 'language-school',
		group: 'knowledge',
		name: { en: 'Language school', ua: 'Мовна школа' },
		tagline: {
			en: 'Language courses for children and adults.',
			ua: 'Мовні курси для дітей і дорослих.',
		},
	},
	{
		slug: 'learning-centre',
		group: 'knowledge',
		name: { en: 'Learning centre', ua: 'Навчальний центр' },
		tagline: {
			en: 'Help with school subjects, exam preparation and clubs.',
			ua: 'Допомога зі шкільними предметами, підготовка до НМТ і гуртки.',
		},
	},
] as const satisfies readonly Business[];

export type BusinessSlug = (typeof businesses)[number]['slug'];
