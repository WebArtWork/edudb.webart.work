import type { Text } from '../../feature/edudb/businesses.data';

/** The draft of how EduDB plans to grow and earn. Prices and targets are proposals, not research. */
export interface RoadmapSection {
	title: Text;
	items: Text[];
}

const t = (en: string, ua: string): Text => ({ en, ua });

export const roadmap: RoadmapSection[] = [
	{
		title: t('Where we are today', 'Де ми зараз'),
		items: [
			t('A family of learning apps under one account, with EduDB as the home for all of them.', 'Родина навчальних застосунків з одним обліковим записом, а EduDB їхній спільний дім.'),
			t('Ukrainian first, following the school programme and the national exam (НМТ), with English as the second language.', 'Насамперед українською, за шкільною програмою та НМТ, англійська друга мова.'),
			t('Lessons, practice and a 3D world in the subject apps.', 'Уроки, практика та 3D-світ у предметних застосунках.'),
			t('Teachers with group classes, schools, universities, academies, businesses and jobs on EduDB.', 'Викладачі з груповими заняттями, школи, університети, академії, бізнеси та вакансії на EduDB.'),
			t('Teachers, rankings and students shown today are still samples. Real people are the next step.', 'Викладачі, рейтинги та учні поки що приклади. Наступний крок: справжні люди.'),
			t('The lessons still need to be read by specialists.', 'Уроки ще мають прочитати фахівці.'),
		],
	},
	{
		title: t('Who we serve', 'Для кого ми'),
		items: [
			t('Pupils of grades 5–11 who want to understand a school subject.', 'Учні 5–11 класів, які хочуть зрозуміти шкільний предмет.'),
			t('Entrants preparing for НМТ: the group with the clearest need and a clear deadline.', 'Вступники, що готуються до НМТ: група з найяснішою потребою та чітким терміном.'),
			t('Parents who want to see that their child is really learning.', 'Батьки, які хочуть бачити, що дитина справді вчиться.'),
			t('Private tutors who need students, a timetable and ready materials.', 'Репетитори, яким потрібні учні, розклад і готові матеріали.'),
			t('School teachers who need practice for a class without preparing it themselves.', 'Вчителі, яким потрібна практика для класу без власної підготовки.'),
			t('Schools, universities and academies that want to be seen and to fill their courses.', 'Школи, університети та академії, які хочуть бути помітними й набирати на курси.'),
			t('Business owners who look for young people with proven skills.', 'Власники бізнесу, які шукають молодь із підтвердженими навичками.'),
			t('Adults who learn a language, a trade or a hobby.', 'Дорослі, які вчать мову, ремесло чи хобі.'),
		],
	},
	{
		title: t('What we say about ourselves', 'Що ми про себе говоримо'),
		items: [
			t('Main message: learn for free, prove your skills, find a teacher or a job.', 'Головна думка: вчися безкоштовно, доведи свої вміння, знайди викладача чи роботу.'),
			t('For entrants: every НМТ subject in one place.', 'Для вступників: усі предмети НМТ в одному місці.'),
			t('For teachers: your students, groups and materials in one place, free to start.', 'Для викладачів: учні, групи й матеріали в одному місці, старт безкоштовний.'),
			t('For businesses: see what a candidate can really do, not only what the CV says.', 'Для бізнесу: побачте, що кандидат справді вміє, а не лише що написано в резюме.'),
			t('For parents: safe, no gambling tricks, no ads inside lessons.', 'Для батьків: безпечно, без азартних прийомів і реклами в уроках.'),
		],
	},
	{
		title: t('Before any marketing', 'До будь-якого маркетингу'),
		items: [
			t('A privacy policy and terms of use, with a person or company legally responsible.', 'Політика конфіденційності та умови користування, із юридично відповідальною особою.'),
			t('Specialists check the lessons, starting with the НМТ subjects.', 'Фахівці перевіряють уроки, починаючи з предметів НМТ.'),
			t('10–20 real teachers and 2–3 schools replace the sample data.', '10–20 справжніх викладачів і 2–3 школи замінюють приклади.'),
			t('Visit counting in every app, so we know which ones people use.', 'Підрахунок відвідувань у кожному застосунку, щоб знати, якими користуються.'),
			t('Feedback that nobody misses: one list of open reports for all apps and a notification.', 'Відгуки, які не губляться: один список відкритих звернень з усіх застосунків і сповіщення.'),
			t('A test of sign-in, saving and account deletion on real phones.', 'Перевірка входу, збереження та видалення облікового запису на справжніх телефонах.'),
		],
	},
	{
		title: t('Marketing: search', 'Маркетинг: пошук'),
		items: [
			t('Every lesson answers one question people type into Google, in Ukrainian.', 'Кожен урок відповідає на одне запитання, яке люди вводять у Google українською.'),
			t('Pages for exam topics: "НМТ mathematics: quadratic equations".', 'Сторінки під теми іспиту: «НМТ математика: квадратні рівняння».'),
			t('Own addresses for teachers, schools and companies, so Google can show them.', 'Власні адреси для викладачів, шкіл і компаній, щоб Google міг їх показувати.'),
			t('Printable short versions of lessons that teachers link to.', 'Друковані короткі версії уроків, на які посилаються викладачі.'),
			t('Pages about professions: what a barista or an accountant must know and where to learn it.', 'Сторінки про професії: що має знати бариста чи бухгалтер і де цього навчитися.'),
			t('Search Console for all sites, with a monthly review of the queries.', 'Search Console для всіх сайтів і щомісячний перегляд запитів.'),
		],
	},
	{
		title: t('Marketing: social media and video', 'Маркетинг: соцмережі та відео'),
		items: [
			t('Short videos on TikTok, Reels and Shorts: one exam mistake in 30 seconds.', 'Короткі відео в TikTok, Reels і Shorts: одна помилка на іспиті за 30 секунд.'),
			t('A question of the day with the answer in the app.', 'Запитання дня з відповіддю в застосунку.'),
			t('A Telegram channel with daily practice for НМТ.', 'Telegram-канал із щоденною практикою до НМТ.'),
			t('A Telegram or Viber bot that sends a task and keeps a streak.', 'Бот у Telegram чи Viber, який надсилає завдання й рахує серію днів.'),
			t('Videos of the 3D world and chess races: they look different from a textbook.', 'Відео 3D-світу та шахових перегонів: вони не схожі на підручник.'),
			t('YouTube lessons made from our texts, each with a link to practice.', 'Уроки на YouTube за нашими текстами, кожен із посиланням на практику.'),
			t('The story of building the platform, told openly on LinkedIn, DOU and Facebook.', 'Відверта історія створення платформи в LinkedIn, на DOU та у Facebook.'),
		],
	},
	{
		title: t('Marketing: teachers and schools', 'Маркетинг: викладачі та школи'),
		items: [
			t('Invite the first 20 teachers by hand and set up their pages together with them.', 'Особисто запросити перших 20 викладачів і разом налаштувати їхні сторінки.'),
			t('A "Founding teacher" mark that stays for those who join in the first year.', 'Позначка «Викладач-засновник» назавжди для тих, хто приєднається першого року.'),
			t('"Checked by a teacher" on lessons, with the name of the teacher.', 'Позначка «Перевірено викладачем» на уроках з його ім’ям.'),
			t('Posts in teachers’ Facebook and Viber groups with one useful material, not an advertisement.', 'Дописи в учительських групах у Facebook і Viber з корисним матеріалом, а не рекламою.'),
			t('Free webinars: how to run a class with our apps.', 'Безкоштовні вебінари: як провести урок із нашими застосунками.'),
			t('Pilot schools get a director dashboard and help for a whole term.', 'Пілотні школи отримують кабінет директора й підтримку на цілий семестр.'),
			t('Presentations at teachers’ conferences and methodical unions.', 'Виступи на вчительських конференціях і методичних об’єднаннях.'),
		],
	},
	{
		title: t('Marketing: students, parents and events', 'Маркетинг: учні, батьки та події'),
		items: [
			t('School against school: a monthly competition on the school ranking.', 'Школа проти школи: щомісячне змагання в рейтингу шкіл.'),
			t('City rankings shared as a picture: "I am #3 in chemistry in Kamianets-Podilskyi".', 'Рейтинг міста картинкою: «Я №3 з хімії в Кам’янці-Подільському».'),
			t('Invite a friend and both get coins for the shop, never for the ranking.', 'Запроси друга, і обоє отримаєте монети для крамниці, але не для рейтингу.'),
			t('A certificate of progress that a pupil can show to parents.', 'Сертифікат прогресу, який учень може показати батькам.'),
			t('A weekly message to parents about what was learned, only if the family turns it on.', 'Щотижневий лист батькам про вивчене, лише якщо родина його ввімкне.'),
			t('A free mock НМТ on the same day for everyone, a few times a year.', 'Безкоштовний пробний НМТ в один день для всіх, кілька разів на рік.'),
			t('Student ambassadors in schools and universities.', 'Амбасадори серед учнів і студентів.'),
		],
	},
	{
		title: t('Marketing: businesses and partners', 'Маркетинг: бізнес і партнери'),
		items: [
			t('Start in one city: Kamianets-Podilskyi businesses, schools and teachers together.', 'Почати з одного міста: бізнеси, школи та викладачі Кам’янця-Подільського разом.'),
			t('Offer the first companies a free page and free job posts in exchange for honest feedback.', 'Першим компаніям: безкоштовна сторінка й вакансії в обмін на чесний відгук.'),
			t('Partners: city councils, youth centres, libraries, IT clusters, chambers of commerce.', 'Партнери: міські ради, молодіжні центри, бібліотеки, IT-кластери, торгові палати.'),
			t('Sponsored competitions: a cafe sponsors the cooking contest, an IT company the coding one.', 'Спонсорські змагання: кав’ярня підтримує кулінарний конкурс, IT-компанія з програмування.'),
			t('Local media and education portals: one story about a real student or teacher.', 'Місцеві медіа та освітні портали: одна історія про справжнього учня чи викладача.'),
		],
	},
	{
		title: t('Marketing: app stores and paid ads', 'Маркетинг: магазини застосунків і платна реклама'),
		items: [
			t('Google Play and App Store for chess, coder and TrainUp first, then the НМТ subjects.', 'Google Play та App Store спершу для chess, coder і TrainUp, далі предмети НМТ.'),
			t('Good screenshots and descriptions in Ukrainian, and a polite request for a rating.', 'Якісні знімки та описи українською й ввічливе прохання оцінити.'),
			t('No paid ads until we know that people come back after a week.', 'Жодної платної реклами, доки не знаємо, що люди повертаються через тиждень.'),
			t('Then small tests of 3,000–5,000 UAH, aimed at teachers and parents, not at children.', 'Потім невеликі тести по 3 000–5 000 грн, спрямовані на викладачів і батьків, а не на дітей.'),
		],
	},
	{
		title: t('The year 2027 by season', '2027 рік за сезонами'),
		items: [
			t('January–February: legal pages, first teachers, lesson checks, visit counting.', 'Січень і лютий: юридичні сторінки, перші викладачі, перевірка уроків, підрахунок відвідувань.'),
			t('March–May: НМТ campaign, mock exam, daily practice.', 'Березень–травень: кампанія до НМТ, пробний іспит, щоденна практика.'),
			t('June–August: hobbies and skills, business pages, jobs for the summer.', 'Червень–серпень: хобі та навички, сторінки бізнесів, літні вакансії.'),
			t('September–October: schools and teachers, school competitions.', 'Вересень і жовтень: школи та викладачі, шкільні змагання.'),
			t('November–December: paid features for teachers, review of the year, plan for 2028.', 'Листопад і грудень: платні можливості для викладачів, підсумки року, план на 2028.'),
		],
	},
	{
		title: t('Money: our rules', 'Гроші: наші правила'),
		items: [
			t('Lessons and basic practice stay free for everyone.', 'Уроки та базова практика залишаються безкоштовними для всіх.'),
			t('Rankings, points and achievements can never be bought.', 'Рейтинг, бали й досягнення не можна купити.'),
			t('No loot boxes, no random prizes, no real money for coins.', 'Без скриньок із випадковими призами та без купівлі монет за гроші.'),
			t('No selling of personal data, ever.', 'Ніколи не продаємо персональні дані.'),
			t('Earn first from adults and organisations, not from children.', 'Спершу заробляємо на дорослих і організаціях, а не на дітях.'),
		],
	},
	{
		title: t('Money: teachers and tutors', 'Гроші: викладачі та репетитори'),
		items: [
			t('Free: a page, one group, requests from students.', 'Безкоштовно: сторінка, одна група, заявки учнів.'),
			t('Teacher Pro, about 150–300 UAH a month: more groups, homework, progress of each student, ready tests.', 'Teacher Pro, близько 150–300 грн на місяць: більше груп, домашні завдання, прогрес кожного учня, готові тести.'),
			t('A commission of 5–10% when a student pays for a class through EduDB.', 'Комісія 5–10%, коли учень платить за заняття через EduDB.'),
			t('A higher place in the teacher list, clearly marked as promoted, never in the ranking.', 'Вище місце в списку викладачів із чіткою позначкою «реклама», але ніколи в рейтингу.'),
			t('Selling materials of teachers: worksheets and courses, with our share.', 'Продаж матеріалів викладачів: робочих аркушів і курсів, із нашою часткою.'),
			t('Video lessons and a whiteboard inside the platform as a paid tool.', 'Відеозаняття та дошка всередині платформи як платний інструмент.'),
		],
	},
	{
		title: t('Money: schools, universities and academies', 'Гроші: школи, університети та академії'),
		items: [
			t('School licence per year: director dashboard, class reports, school competitions.', 'Річна ліцензія для школи: кабінет директора, звіти по класах, шкільні змагання.'),
			t('A free tier for public schools, paid support and training for those who want it.', 'Для державних шкіл безкоштовний тариф, а підтримка й навчання за бажанням платно.'),
			t('A paid profile for universities and academies with courses and an application button.', 'Платний профіль для університетів та академій із курсами й кнопкою заявки.'),
			t('A fee for each application or enrolled student sent to an academy.', 'Плата за кожну заявку чи зарахованого слухача, який прийшов в академію.'),
			t('A private version for a school or a company with its own lessons.', 'Окрема версія для школи чи компанії з власними уроками.'),
		],
	},
	{
		title: t('Money: businesses and jobs', 'Гроші: бізнес і вакансії'),
		items: [
			t('Free: a company page and one open job.', 'Безкоштовно: сторінка компанії та одна вакансія.'),
			t('More open jobs, about 300–600 UAH per job a month.', 'Більше вакансій, близько 300–600 грн за вакансію на місяць.'),
			t('A subscription to search candidates by proven skills and city.', 'Підписка на пошук кандидатів за підтвердженими навичками та містом.'),
			t('A success fee when somebody is hired.', 'Винагорода за успішний найм.'),
			t('Staff training: a company buys courses and sees the progress of its team.', 'Навчання персоналу: компанія купує курси й бачить прогрес команди.'),
			t('Business games, such as the coffee shop simulator, made to order.', 'Бізнес-симулятори на замовлення, як-от симулятор кав’ярні.'),
			t('Sponsorship of a subject or a competition with the name of the sponsor.', 'Спонсорство предмета чи змагання з ім’ям спонсора.'),
		],
	},
	{
		title: t('Money: learners and families', 'Гроші: учні та родини'),
		items: [
			t('Premium, about 100–200 UAH a month: mock exams, personal plan, detailed mistakes, offline use.', 'Преміум, близько 100–200 грн на місяць: пробні іспити, особистий план, розбір помилок, робота офлайн.'),
			t('One payment for the whole НМТ season.', 'Один платіж за весь сезон НМТ.'),
			t('A family plan for several children.', 'Сімейний тариф на кількох дітей.'),
			t('An AI helper that explains a mistake, with a monthly limit.', 'ШІ-помічник, який пояснює помилку, з місячним лімітом.'),
			t('Certificates with a public check page, for adults.', 'Сертифікати з публічною сторінкою перевірки, для дорослих.'),
			t('Looks for the profile and the 3D world, at fixed prices.', 'Оформлення профілю та 3D-світу за фіксованими цінами.'),
			t('Printed workbooks made from our tasks.', 'Друковані зошити з наших завдань.'),
		],
	},
	{
		title: t('Money: other sources', 'Гроші: інші джерела'),
		items: [
			t('Donations and a "Support the project" page.', 'Донати та сторінка «Підтримати проєкт».'),
			t('Education grants from Ukrainian and international programmes.', 'Освітні гранти від українських і міжнародних програм.'),
			t('Building apps and simulators for others, using our packages.', 'Розробка застосунків і симуляторів на замовлення з нашими пакетами.'),
			t('Licensing lessons and question banks to other services, after the rights are sorted out.', 'Ліцензування уроків і банків запитань іншим сервісам, коли врегулюємо права.'),
			t('Affiliate fees from books and equipment, only where it really helps.', 'Партнерські відрахування за книжки й обладнання, лише де це справді корисно.'),
			t('Careful sponsor banners for adults only, never inside lessons.', 'Обережні банери спонсорів лише для дорослих і ніколи всередині уроків.'),
		],
	},
	{
		title: t('What we need to take money', 'Що потрібно, щоб приймати гроші'),
		items: [
			t('A registered business (ФОП or company) and an accountant.', 'Зареєстрований ФОП чи компанія та бухгалтер.'),
			t('A public offer, refund rules and invoices for schools and companies.', 'Публічна оферта, правила повернення та рахунки для шкіл і компаній.'),
			t('A payment provider: LiqPay, WayForPay or monobank acquiring.', 'Платіжний сервіс: LiqPay, WayForPay чи еквайринг monobank.'),
			t('In phone apps, Google and Apple take 15–30% and have their own payment rules.', 'У мобільних застосунках Google та Apple беруть 15–30% і мають власні правила оплати.'),
			t('Consent of parents before anything is bought by or for a child.', 'Згода батьків перед будь-якою покупкою дитиною чи для неї.'),
			t('Paid features checked on the server, because the code of the apps is open.', 'Платні можливості перевіряє сервер, бо код застосунків відкритий.'),
		],
	},
	{
		title: t('Costs to watch', 'Витрати, за якими стежити'),
		items: [
			t('Firebase reads and writes, the API server and domains.', 'Читання й записи Firebase, сервер API та домени.'),
			t('AI models for the helper and the chat.', 'Моделі ШІ для помічника та чату.'),
			t('Video calls: a relay server for users on strict networks.', 'Відеозв’язок: сервер-ретранслятор для користувачів зі складними мережами.'),
			t('Payment to specialists who check lessons.', 'Оплата фахівцям, які перевіряють уроки.'),
			t('Support: somebody answers teachers, parents and companies.', 'Підтримка: хтось відповідає викладачам, батькам і компаніям.'),
		],
	},
	{
		title: t('Numbers we watch and first targets', 'Показники та перші цілі'),
		items: [
			t('Visitors per week for each app.', 'Відвідувачі за тиждень у кожному застосунку.'),
			t('How many return after 7 and 30 days.', 'Скільки повертаються через 7 і 30 днів.'),
			t('Solved tasks and finished lessons per learner.', 'Розв’язані завдання та пройдені уроки на учня.'),
			t('First half of 2027: 50 teachers, 10 schools, 30 companies, 5,000 weekly visitors.', 'Перше півріччя 2027: 50 викладачів, 10 шкіл, 30 компаній, 5 000 відвідувачів на тиждень.'),
			t('End of 2027: the first 100 paying customers and costs covered.', 'Кінець 2027: перші 100 платних клієнтів і покриті витрати.'),
		],
	},
	{
		title: t('Risks', 'Ризики'),
		items: [
			t('Too many apps for a small team: focus on the few that people use.', 'Забагато застосунків для малої команди: зосередитися на тих, якими користуються.'),
			t('A wrong fact in a lesson costs trust: specialists and reports.', 'Помилка в уроці коштує довіри: фахівці та звернення.'),
			t('Data of children: keep as little as possible and protect it.', 'Дані дітей: зберігати якнайменше й захищати.'),
			t('Fake ranking results: the server must control the ratings.', 'Накручені результати: рейтинги має контролювати сервер.'),
			t('Big free competitors: win with the Ukrainian programme, teachers and the local community.', 'Великі безкоштовні конкуренти: вигравати українською програмою, викладачами та місцевою спільнотою.'),
			t('Money comes later than expected: keep costs low and take custom work.', 'Гроші приходять пізніше: тримати витрати низькими й брати замовлення.'),
		],
	},
	{
		title: t('Questions to decide', 'Що ще вирішити'),
		items: [
			t('Which city and which three subjects do we start with?', 'З якого міста та яких трьох предметів починаємо?'),
			t('Who is legally responsible for the platform?', 'Хто юридично відповідає за платформу?'),
			t('Which money source do we test first: teachers, companies or НМТ premium?', 'Яке джерело доходу перевіряємо першим: викладачі, компанії чи преміум до НМТ?'),
			t('How many hours a week can the team give to marketing and support?', 'Скільки годин на тиждень команда може віддати маркетингу й підтримці?'),
			t('Do we look for investment or grow from our own income?', 'Шукаємо інвестиції чи ростемо з власних доходів?'),
		],
	},
];
