import type { Localized } from '../types'

/** Long-form page content (SAMPLE copy). Final texts to be written and reviewed per language. */
const L = (en: string, hy: string, ru: string): Localized => ({ en, hy, ru })

export const CONTACT_EMAIL = 'hello@tunik.example'

export const about: { title: Localized; body: Localized }[] = [
  {
    title: L('Why Tunik exists', 'Ինչու է ստեղծվել Tunik-ը', 'Зачем нужен Tunik'),
    body: L(
      'Looking for a home in Armenia often means scrolling through duplicate ads, outdated prices and photos that do not match the apartment. Tunik is built to fix that: every listing is reviewed, listings expire unless they are renewed, and agencies are verified before they get a badge.',
      'Հայաստանում տուն փնտրելը հաճախ նշանակում է թերթել կրկնվող հայտարարություններ, հնացած գներ և լուսանկարներ, որոնք չեն համապատասխանում բնակարանին։ Tunik-ը ստեղծված է դա շտկելու համար․ յուրաքանչյուր հայտարարություն ստուգվում է, հայտարարությունների ժամկետն ավարտվում է, եթե դրանք չեն թարմացվում, իսկ գործակալությունները ստուգվում են նախքան նշան ստանալը։',
      'Поиск жилья в Армении часто означает дубли объявлений, устаревшие цены и фото, не похожие на квартиру. Tunik создан, чтобы это исправить: каждое объявление проверяется, объявления без продления снимаются, а агентства получают значок только после проверки.',
    ),
  },
  {
    title: L('Made for Armenia and the diaspora', 'Հայաստանի և սփյուռքի համար', 'Для Армении и диаспоры'),
    body: L(
      'Tunik works in Armenian, English and Russian, shows prices in drams and dollars, and helps buyers abroad with clear facts, maps and price history before they ever book a viewing.',
      'Tunik-ը աշխատում է հայերեն, անգլերեն և ռուսերեն, ցույց է տալիս գները դրամով և դոլարով, և օգնում է արտերկրի գնորդներին հստակ տվյալներով, քարտեզներով և գնի պատմությամբ՝ նախքան դիտում պատվիրելը։',
      'Tunik работает на армянском, английском и русском, показывает цены в драмах и долларах и помогает покупателям из-за рубежа понятными фактами, картами и историей цен ещё до просмотра.',
    ),
  },
  {
    title: L('This is an early preview', 'Սա վաղ նախադիտում է', 'Это ранняя версия'),
    body: L(
      'The platform is being built release by release. Listings, agencies and statistics on this preview are sample data created for demonstration.',
      'Հարթակը կառուցվում է թողարկում առ թողարկում։ Այս նախադիտման հայտարարությունները, գործակալությունները և վիճակագրությունը ցուցադրման համար ստեղծված օրինակային տվյալներ են։',
      'Платформа создаётся поэтапно. Объявления, агентства и статистика в этой версии — примерные данные для демонстрации.',
    ),
  },
]

export const faq: { q: Localized; a: Localized }[] = [
  {
    q: L('Is it free to search and contact owners?', 'Անվճա՞ր է որոնելը և սեփականատերերի հետ կապվելը', 'Поиск и связь с владельцами бесплатны?'),
    a: L('Yes. Searching, saving listings and contacting owners or agents is always free for seekers.', 'Այո։ Որոնելը, հայտարարությունները պահպանելը և սեփականատերերի կամ գործակալների հետ կապվելը միշտ անվճար է։', 'Да. Поиск, сохранение объявлений и связь с владельцами или агентами всегда бесплатны.'),
  },
  {
    q: L('Why is the exact address hidden?', 'Ինչու է ճշգրիտ հասցեն թաքցված', 'Почему скрыт точный адрес?'),
    a: L('Owners can choose to show only the approximate area for privacy and safety. The owner or agent shares the exact address after you get in touch.', 'Սեփականատերերը կարող են ընտրել ցույց տալ միայն մոտավոր տարածքը՝ գաղտնիության և անվտանգության համար։ Ճշգրիտ հասցեն տրամադրվում է կապ հաստատելուց հետո։', 'Владелец может показывать только примерный район ради приватности и безопасности. Точный адрес сообщают после связи.'),
  },
  {
    q: L('How do you fight fake listings?', 'Ինչպես եք պայքարում կեղծ հայտարարությունների դեմ', 'Как вы боретесь с фейковыми объявлениями?'),
    a: L('Moderators review new and edited listings, we detect duplicate photos and unrealistic prices, and anyone can report a listing. Listings expire after 30 days unless renewed.', 'Մոդերատորները ստուգում են նոր և խմբագրված հայտարարությունները, մենք հայտնաբերում ենք կրկնվող լուսանկարներ և անիրատեսական գներ, և յուրաքանչյուրը կարող է բողոքել հայտարարության մասին։ Հայտարարությունների ժամկետը 30 օր է։', 'Модераторы проверяют новые и изменённые объявления, мы находим повторяющиеся фото и нереальные цены, а любой может пожаловаться на объявление. Срок объявления — 30 дней без продления.'),
  },
  {
    q: L('Which currency are prices in?', 'Ինչ արժույթով են գները', 'В какой валюте цены?'),
    a: L('Switch between US dollars and Armenian drams at the top of any page. Conversions use the daily exchange rate.', 'Ցանկացած էջի վերևում կարող եք ընտրել ԱՄՆ դոլար կամ հայկական դրամ։ Փոխարկումն օգտագործում է օրվա փոխարժեքը։', 'Переключайтесь между долларами и драмами вверху любой страницы. Пересчёт идёт по дневному курсу.'),
  },
  {
    q: L('Should I ever pay a deposit online?', 'Արժե՞ արդյոք կանխավճար վճարել առցանց', 'Можно ли платить задаток онлайн?'),
    a: L('Never send money before you have seen the property and checked the ownership documents. Tunik never asks you to pay owners through the site.', 'Երբեք գումար մի ուղարկեք՝ նախքան գույքը տեսնելը և սեփականության փաստաթղթերը ստուգելը։ Tunik-ը երբեք չի խնդրում վճարել սեփականատերերին կայքի միջոցով։', 'Никогда не переводите деньги, пока не увидели объект и не проверили документы о собственности. Tunik никогда не просит платить владельцам через сайт.'),
  },
  {
    q: L('How do I publish my property?', 'Ինչպես տեղադրել իմ գույքը', 'Как разместить свою недвижимость?'),
    a: L('Owner accounts open in the next release. Until then, email us and our team will publish your listing for you.', 'Սեփականատերերի հաշիվները կբացվեն հաջորդ թողարկումում։ Մինչ այդ գրեք մեզ, և մեր թիմը կտեղադրի ձեր հայտարարությունը։', 'Аккаунты собственников откроются в следующем выпуске. До этого напишите нам — команда разместит объявление за вас.'),
  },
]

export type LegalKey = 'terms' | 'privacy' | 'cookies' | 'listing-rules'

export const legal: Record<LegalKey, { heading: Localized; text: Localized }[]> = {
  terms: [
    { heading: L('1. About the service', '1. Ծառայության մասին', '1. О сервисе'), text: L('Tunik is an online platform where owners and agencies publish property listings and visitors search them. Tunik is not a party to any transaction between users.', 'Tunik-ը առցանց հարթակ է, որտեղ սեփականատերերը և գործակալությունները տեղադրում են անշարժ գույքի հայտարարություններ, իսկ այցելուները որոնում են դրանք։ Tunik-ը օգտատերերի միջև գործարքների կողմ չէ։', 'Tunik — онлайн-платформа, где владельцы и агентства публикуют объявления, а посетители ищут их. Tunik не является стороной сделок между пользователями.') },
    { heading: L('2. Accounts', '2. Հաշիվներ', '2. Аккаунты'), text: L('You are responsible for the accuracy of the information you publish and for keeping your login details secure.', 'Դուք պատասխանատու եք ձեր հրապարակած տեղեկատվության ճշգրտության և մուտքի տվյալների անվտանգության համար։', 'Вы отвечаете за достоверность публикуемой информации и за безопасность своих данных для входа.') },
    { heading: L('3. Listings and moderation', '3. Հայտարարություններ և մոդերացիա', '3. Объявления и модерация'), text: L('We may edit, reject or remove listings that break the listing rules, without refund of paid promotion when the rules were clearly broken.', 'Մենք կարող ենք խմբագրել, մերժել կամ հեռացնել կանոնները խախտող հայտարարությունները։', 'Мы можем редактировать, отклонять или удалять объявления, нарушающие правила размещения.') },
    { heading: L('4. Payments', '4. Վճարումներ', '4. Платежи'), text: L('Prices for promotions and plans are shown before payment and calculated on our servers. Refund conditions are described on the payment page.', 'Առաջխաղացման և սակագների գները ցուցադրվում են նախքան վճարումը։ Վերադարձի պայմանները նկարագրված են վճարման էջում։', 'Цены на продвижение и тарифы показываются до оплаты. Условия возврата описаны на странице оплаты.') },
  ],
  privacy: [
    { heading: L('What we collect', 'Ինչ ենք հավաքում', 'Что мы собираем'), text: L('Account details (name, email, phone), listings you publish, messages you send through the platform and basic usage data.', 'Հաշվի տվյալներ (անուն, էլ. փոստ, հեռախոս), ձեր տեղադրած հայտարարությունները, հարթակով ուղարկված հաղորդագրությունները և օգտագործման հիմնական տվյալներ։', 'Данные аккаунта (имя, почта, телефон), ваши объявления, сообщения через платформу и базовые данные об использовании.') },
    { heading: L('How we use it', 'Ինչպես ենք օգտագործում', 'Как мы их используем'), text: L('To run the service, prevent fraud, send the alerts you subscribe to and improve search. We do not sell personal data.', 'Ծառայությունը գործարկելու, խարդախությունը կանխելու, ձեր բաժանորդագրված ծանուցումներն ուղարկելու և որոնումը բարելավելու համար։ Մենք անձնական տվյալներ չենք վաճառում։', 'Чтобы сервис работал, для защиты от мошенничества, отправки подписок и улучшения поиска. Мы не продаём персональные данные.') },
    { heading: L('Photos', 'Լուսանկարներ', 'Фотографии'), text: L('Location metadata (GPS) is removed from every uploaded photo.', 'Յուրաքանչյուր վերբեռնված լուսանկարից հեռացվում են տեղադրության մետատվյալները (GPS)։', 'Из каждой загруженной фотографии удаляются данные о местоположении (GPS).') },
    { heading: L('Your rights', 'Ձեր իրավունքները', 'Ваши права'), text: L('You can request a copy of your data or its deletion at any time. Visitors from the EU have rights under the GDPR.', 'Դուք կարող եք ցանկացած պահի պահանջել ձեր տվյալների պատճենը կամ դրանց ջնջումը։', 'Вы можете в любой момент запросить копию данных или их удаление. Посетители из ЕС имеют права по GDPR.') },
  ],
  cookies: [
    { heading: L('Essential storage', 'Անհրաժեշտ պահոց', 'Необходимое хранилище'), text: L('This preview stores your language, currency, saved listings and compare list in your browser’s local storage. No advertising or tracking cookies are used.', 'Այս նախադիտումը պահում է ձեր լեզուն, արժույթը, պահպանված հայտարարությունները և համեմատման ցանկը ձեր դիտարկիչի տեղային պահոցում։ Գովազդային կամ հետևող cookie-ներ չեն օգտագործվում։', 'Эта версия хранит язык, валюту, избранное и список сравнения в локальном хранилище браузера. Рекламные и отслеживающие cookie не используются.') },
    { heading: L('Analytics', 'Վերլուծություն', 'Аналитика'), text: L('If analytics are added before launch, they will only run after you agree in the cookie banner.', 'Եթե վերլուծությունն ավելացվի գործարկումից առաջ, այն կաշխատի միայն cookie-ների պաստառում ձեր համաձայնությունից հետո։', 'Если до запуска будет добавлена аналитика, она заработает только после вашего согласия в баннере cookie.') },
  ],
  'listing-rules': [
    { heading: L('Real property, real photos', 'Իրական գույք, իրական լուսանկարներ', 'Реальный объект, реальные фото'), text: L('Photos must show the actual property. No stock images, no watermarks of other websites.', 'Լուսանկարները պետք է ցույց տան իրական գույքը։ Ոչ ֆոտոբանկի նկարներ, ոչ այլ կայքերի ջրանիշեր։', 'Фото должны показывать реальный объект. Без фотостоков и водяных знаков других сайтов.') },
    { heading: L('Honest price', 'Ազնիվ գին', 'Честная цена'), text: L('Show the full price. Fake low prices to attract calls are removed.', 'Նշեք ամբողջական գինը։ Զանգեր գրավելու համար կեղծ ցածր գները հեռացվում են։', 'Указывайте полную цену. Заниженные цены ради звонков удаляются.') },
    { heading: L('One property, one listing', 'Մեկ գույք՝ մեկ հայտարարություն', 'Один объект — одно объявление'), text: L('Duplicates of the same property are merged or removed.', 'Նույն գույքի կրկնօրինակները միավորվում կամ հեռացվում են։', 'Дубли одного объекта объединяются или удаляются.') },
    { heading: L('Keep it current', 'Պահեք թարմ', 'Поддерживайте актуальность'), text: L('Mark the listing as sold or rented as soon as it is no longer available. Listings expire after 30 days.', 'Նշեք հայտարարությունը որպես վաճառված կամ վարձակալված, երբ այն այլևս հասանելի չէ։ Ժամկետը 30 օր է։', 'Отмечайте объявление проданным или сданным, как только объект недоступен. Срок — 30 дней.') },
  ],
}
