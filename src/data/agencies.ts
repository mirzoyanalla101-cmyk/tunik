import type { Agency, Agent } from '../types'

/** SAMPLE agencies and agents. Names are invented; phone numbers are not real. */
export const agencies: Agency[] = [
  {
    slug: 'kamar-realty',
    name: 'Kamar Realty',
    verified: true,
    founded: 2011,
    logoColor: '#9C4A31',
    phone: '+374 10 000 101',
    email: 'hello@kamar.example',
    address: { en: '12 Tumanyan St, Yerevan', hy: 'Թումանյան 12, Երևան', ru: 'ул. Туманяна 12, Ереван' },
    about: {
      en: 'A boutique agency focused on central Yerevan. Every listing is visited and photographed by our team before it goes online.',
      hy: 'Կենտրոնական Երևանի վրա կենտրոնացած փոքր գործակալություն։ Յուրաքանչյուր հայտարարություն մեր թիմը այցելում և լուսանկարում է նախքան հրապարակելը։',
      ru: 'Бутиковое агентство, работающее в центре Еревана. Каждый объект наша команда осматривает и фотографирует до публикации.',
    },
    rating: 4.8,
    reviewCount: 64,
    agentIds: ['a1', 'a2', 'a3'],
  },
  {
    slug: 'hrazdan-homes',
    name: 'Hrazdan Homes',
    verified: true,
    founded: 2016,
    logoColor: '#256649',
    phone: '+374 10 000 202',
    email: 'info@hrazdan.example',
    address: { en: '41 Komitas Ave, Yerevan', hy: 'Կոմիտասի պող. 41, Երևան', ru: 'пр. Комитаса 41, Ереван' },
    about: {
      en: 'Family apartments and new buildings in Arabkir, Davtashen and Ajapnyak. We help diaspora buyers with remote viewings and paperwork.',
      hy: 'Ընտանեկան բնակարաններ և նորակառույցներ Արաբկիրում, Դավթաշենում և Աջափնյակում։ Օգնում ենք սփյուռքահայ գնորդներին հեռավար դիտումներով և փաստաթղթերով։',
      ru: 'Семейные квартиры и новостройки в Арабкире, Давташене и Аджапняке. Помогаем покупателям из диаспоры с удалёнными показами и документами.',
    },
    rating: 4.6,
    reviewCount: 41,
    agentIds: ['a4', 'a5', 'a6'],
  },
  {
    slug: 'sev-qar-homes',
    name: 'Sev Qar Homes',
    verified: true,
    founded: 2014,
    logoColor: '#3E3A34',
    phone: '+374 312 00 303',
    email: 'office@sevqar.example',
    address: { en: '8 Rustaveli St, Gyumri', hy: 'Ռուսթավելի 8, Գյումրի', ru: 'ул. Руставели 8, Гюмри' },
    about: {
      en: 'Gyumri specialists: historic black tuff houses, apartments and restoration projects.',
      hy: 'Գյումրիի մասնագետներ՝ պատմական սև տուֆե տներ, բնակարաններ և վերականգնման նախագծեր։',
      ru: 'Специалисты по Гюмри: исторические дома из чёрного туфа, квартиры и проекты реставрации.',
    },
    rating: 4.7,
    reviewCount: 23,
    agentIds: ['a7', 'a8'],
  },
  {
    slug: 'nairi-estate',
    name: 'Nairi Estate',
    verified: false,
    founded: 2020,
    logoColor: '#2B6CB0',
    phone: '+374 10 000 404',
    email: 'team@nairi.example',
    address: { en: '3 Gai Ave, Yerevan', hy: 'Գայի պող. 3, Երևան', ru: 'пр. Гая 3, Ереван' },
    about: {
      en: 'Rentals and sales in eastern Yerevan: Nor Nork, Avan and Kanaker-Zeytun.',
      hy: 'Վարձակալություն և վաճառք Երևանի արևելքում՝ Նոր Նորք, Ավան և Քանաքեռ-Զեյթուն։',
      ru: 'Аренда и продажа на востоке Еревана: Нор-Норк, Аван и Канакер-Зейтун.',
    },
    rating: 4.3,
    reviewCount: 12,
    agentIds: ['a9', 'a10'],
  },
  {
    slug: 'lori-tavush-living',
    name: 'Lori & Tavush Living',
    verified: true,
    founded: 2018,
    logoColor: '#7D3B28',
    phone: '+374 268 00 505',
    email: 'stay@loritavush.example',
    address: { en: '5 Myasnikyan St, Dilijan', hy: 'Մյասնիկյան 5, Դիլիջան', ru: 'ул. Мясникяна 5, Дилижан' },
    about: {
      en: 'Holiday homes, daily rentals and country houses in Dilijan, Vanadzor and Tsaghkadzor.',
      hy: 'Հանգստյան տներ, օրավարձով վարձակալություն և ամառանոցներ Դիլիջանում, Վանաձորում և Ծաղկաձորում։',
      ru: 'Дома для отдыха, посуточная аренда и загородные дома в Дилижане, Ванадзоре и Цахкадзоре.',
    },
    rating: 4.9,
    reviewCount: 88,
    agentIds: ['a11', 'a12'],
  },
]

const n = (en: string, hy: string, ru: string) => ({ en, hy, ru })

export const agents: Agent[] = [
  { id: 'a1', slug: 'anna-hakobyan', name: n('Anna Hakobyan', 'Աննա Հակոբյան', 'Анна Акопян'), agencySlug: 'kamar-realty', phone: '+374 91 000 011', languages: ['hy', 'en', 'ru'], verified: true, yearsActive: 9 },
  { id: 'a2', slug: 'davit-sargsyan', name: n('Davit Sargsyan', 'Դավիթ Սարգսյան', 'Давид Саргсян'), agencySlug: 'kamar-realty', phone: '+374 91 000 012', languages: ['hy', 'ru'], verified: true, yearsActive: 6 },
  { id: 'a3', slug: 'lilit-grigoryan', name: n('Lilit Grigoryan', 'Լիլիթ Գրիգորյան', 'Лилит Григорян'), agencySlug: 'kamar-realty', phone: '+374 91 000 013', languages: ['hy', 'en'], verified: true, yearsActive: 4 },
  { id: 'a4', slug: 'aram-petrosyan', name: n('Aram Petrosyan', 'Արամ Պետրոսյան', 'Арам Петросян'), agencySlug: 'hrazdan-homes', phone: '+374 93 000 021', languages: ['hy', 'ru', 'en'], verified: true, yearsActive: 11 },
  { id: 'a5', slug: 'mariam-avetisyan', name: n('Mariam Avetisyan', 'Մարիամ Ավետիսյան', 'Мариам Аветисян'), agencySlug: 'hrazdan-homes', phone: '+374 93 000 022', languages: ['hy', 'en'], verified: true, yearsActive: 5 },
  { id: 'a6', slug: 'tigran-mkrtchyan', name: n('Tigran Mkrtchyan', 'Տիգրան Մկրտչյան', 'Тигран Мкртчян'), agencySlug: 'hrazdan-homes', phone: '+374 93 000 023', languages: ['hy', 'ru'], verified: false, yearsActive: 2 },
  { id: 'a7', slug: 'gayane-harutyunyan', name: n('Gayane Harutyunyan', 'Գայանե Հարությունյան', 'Гаяне Арутюнян'), agencySlug: 'sev-qar-homes', phone: '+374 94 000 031', languages: ['hy', 'ru'], verified: true, yearsActive: 8 },
  { id: 'a8', slug: 'narek-vardanyan', name: n('Narek Vardanyan', 'Նարեկ Վարդանյան', 'Нарек Варданян'), agencySlug: 'sev-qar-homes', phone: '+374 94 000 032', languages: ['hy', 'en', 'ru'], verified: true, yearsActive: 3 },
  { id: 'a9', slug: 'sona-khachatryan', name: n('Sona Khachatryan', 'Սոնա Խաչատրյան', 'Сона Хачатрян'), agencySlug: 'nairi-estate', phone: '+374 95 000 041', languages: ['hy', 'ru'], verified: false, yearsActive: 4 },
  { id: 'a10', slug: 'hayk-martirosyan', name: n('Hayk Martirosyan', 'Հայկ Մարտիրոսյան', 'Айк Мартиросян'), agencySlug: 'nairi-estate', phone: '+374 95 000 042', languages: ['hy', 'en'], verified: false, yearsActive: 2 },
  { id: 'a11', slug: 'ani-poghosyan', name: n('Ani Poghosyan', 'Անի Պողոսյան', 'Ани Погосян'), agencySlug: 'lori-tavush-living', phone: '+374 98 000 051', languages: ['hy', 'en', 'ru'], verified: true, yearsActive: 7 },
  { id: 'a12', slug: 'karen-manukyan', name: n('Karen Manukyan', 'Կարեն Մանուկյան', 'Карен Манукян'), agencySlug: 'lori-tavush-living', phone: '+374 98 000 052', languages: ['hy', 'ru'], verified: true, yearsActive: 10 },
]

export const agencyBySlug = (slug?: string) => agencies.find((a) => a.slug === slug)
export const agentById = (id?: string | null) => agents.find((a) => a.id === id)
export const agentBySlug = (slug?: string) => agents.find((a) => a.slug === slug)
