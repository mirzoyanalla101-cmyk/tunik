import type {
  Amenity,
  BuildingType,
  Condition,
  DealType,
  Listing,
  Localized,
  PricePoint,
  PropertyType,
} from '../types'
import { districts } from './locations'
import { agencies } from './agencies'
import { apartmentExteriors, apartmentInteriors, commercialPhotos, houseExteriors, landPhotos } from './photos'

/**
 * SAMPLE LISTINGS — generated deterministically (same output on every load).
 * Delete this file and src/data/* once Supabase is connected (Release 2).
 */

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = mulberry32(20261219)
const between = (a: number, b: number) => a + rand() * (b - a)
const int = (a: number, b: number) => Math.floor(between(a, b + 1))
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)]
function weighted<T>(pairs: [T, number][]): T {
  const total = pairs.reduce((s, [, w]) => s + w, 0)
  let r = rand() * total
  for (const [v, w] of pairs) {
    if ((r -= w) <= 0) return v
  }
  return pairs[pairs.length - 1][0]
}
function sample<T>(arr: readonly T[], k: number): T[] {
  const copy = [...arr]
  const out: T[] = []
  while (out.length < k && copy.length) out.push(copy.splice(Math.floor(rand() * copy.length), 1)[0])
  return out
}

const s = (en: string, hy: string, ru: string): Localized => ({ en, hy, ru })

const streets: Record<string, Localized[]> = {
  kentron: [
    s('Tumanyan St', 'Թումանյան փ.', 'ул. Туманяна'),
    s('Pushkin St', 'Պուշկինի փ.', 'ул. Пушкина'),
    s('Saryan St', 'Սարյան փ.', 'ул. Сарьяна'),
    s('Mashtots Ave', 'Մաշտոցի պող.', 'пр. Маштоца'),
    s('Teryan St', 'Տերյան փ.', 'ул. Теряна'),
    s('Amiryan St', 'Ամիրյան փ.', 'ул. Амиряна'),
    s('Koghbatsi St', 'Կողբացու փ.', 'ул. Кохбаци'),
    s('Buzand St', 'Բուզանդի փ.', 'ул. Бузанда'),
    s('Sayat-Nova Ave', 'Սայաթ-Նովայի պող.', 'пр. Саят-Новы'),
  ],
  arabkir: [
    s('Komitas Ave', 'Կոմիտասի պող.', 'пр. Комитаса'),
    s('Baghramyan Ave', 'Բաղրամյան պող.', 'пр. Баграмяна'),
    s('Kievyan St', 'Կիևյան փ.', 'ул. Киевяна'),
    s('Vagharshyan St', 'Վաղարշյան փ.', 'ул. Вагаршяна'),
    s('Mamikonyants St', 'Մամիկոնյանց փ.', 'ул. Мамиконянц'),
  ],
  davtashen: [s('Davtashen 2nd district', 'Դավթաշեն 2-րդ թաղամաս', 'Давташен, 2-й квартал'), s('Tigran Petrosyan St', 'Տիգրան Պետրոսյան փ.', 'ул. Тиграна Петросяна')],
  ajapnyak: [s('Halabyan St', 'Հալաբյան փ.', 'ул. Алабяна'), s('Margaryan St', 'Մարգարյան փ.', 'ул. Маргаряна'), s('Lukashin St', 'Լուկաշինի փ.', 'ул. Лукашина')],
  'malatia-sebastia': [s('Sebastia St', 'Սեբաստիայի փ.', 'ул. Себастия'), s('Raffi St', 'Րաֆֆու փ.', 'ул. Раффи'), s('Isakov Ave', 'Իսակովի պող.', 'пр. Исакова')],
  shengavit: [s('Bagratunyats Ave', 'Բագրատունյաց պող.', 'пр. Багратуняц'), s('Shirak St', 'Շիրակի փ.', 'ул. Ширака'), s('Arshakunyats Ave', 'Արշակունյաց պող.', 'пр. Аршакуняц')],
  erebuni: [s('Erebuni St', 'Էրեբունու փ.', 'ул. Эребуни'), s('Artsakh Ave', 'Արցախի պող.', 'пр. Арцаха'), s('Sasuntsi Davit St', 'Սասունցի Դավթի փ.', 'ул. Сасунци Давида')],
  'nor-nork': [s('Gai Ave', 'Գայի պող.', 'пр. Гая'), s('Vratsakan St', 'Վրացական փ.', 'ул. Врацакан'), s('Moldovakan St', 'Մոլդովական փ.', 'ул. Молдовакан')],
  'kanaker-zeytun': [s('Azatutyan Ave', 'Ազատության պող.', 'пр. Азатутян'), s('Nansen St', 'Նանսենի փ.', 'ул. Нансена'), s('Ulnetsi St', 'Ուլնեցու փ.', 'ул. Улнеци')],
  avan: [s('Acharyan St', 'Աճառյան փ.', 'ул. Ачаряна'), s('Khudyakov St', 'Խուդյակովի փ.', 'ул. Худякова')],
  'nork-marash': [s('Armenakyan St', 'Արմենակյան փ.', 'ул. Арменакяна'), s('Ayas St', 'Այասի փ.', 'ул. Аяса')],
  nubarashen: [s('Nubarashen 1st St', 'Նուբարաշեն 1-ին փ.', 'Нубарашен, 1-я ул.'), s('Nubarashen 5th St', 'Նուբարաշեն 5-րդ փ.', 'Нубарашен, 5-я ул.')],
  kumayri: [s('Rustaveli St', 'Ռուսթավելի փ.', 'ул. Руставели'), s('Abovyan St', 'Աբովյան փ.', 'ул. Абовяна'), s('Jivani St', 'Ջիվանու փ.', 'ул. Дживани')],
  ani: [s('Tigran Mets Ave', 'Տիգրան Մեծի պող.', 'пр. Тиграна Меца'), s('Ani district 3', 'Անի թաղամաս 3', 'Район Ани, 3')],
  'vanadzor-center': [s('Tigran Mets Ave', 'Տիգրան Մեծի պող.', 'пр. Тиграна Меца'), s('Batumi St', 'Բաթումի փ.', 'ул. Батуми')],
  'dilijan-center': [s('Myasnikyan St', 'Մյասնիկյան փ.', 'ул. Мясникяна'), s('Getapnya St', 'Գետափնյա փ.', 'ул. Гетапня'), s('Sharambeyan St', 'Շարամբեյան փ.', 'ул. Шарамбеяна')],
  'tsaghkadzor-center': [s('Kecharetsi St', 'Կեչառեցու փ.', 'ул. Кечареци'), s('Orbeli Brothers St', 'Օրբելի եղբայրների փ.', 'ул. Братьев Орбели')],
}

/** How many sample listings per district */
const plan: Record<string, number> = {
  kentron: 26, arabkir: 18, davtashen: 7, ajapnyak: 8, 'malatia-sebastia': 8, shengavit: 8,
  erebuni: 6, 'nor-nork': 9, 'kanaker-zeytun': 7, avan: 6, 'nork-marash': 6, nubarashen: 5,
  kumayri: 8, ani: 5, 'vanadzor-center': 8, 'dilijan-center': 10, 'tsaghkadzor-center': 9,
}

const resort = new Set(['dilijan-center', 'tsaghkadzor-center'])
const suburban = new Set(['nubarashen', 'nork-marash', 'malatia-sebastia', 'kanaker-zeytun'])

const allAmenities: Amenity[] = [
  'balcony', 'elevator', 'parking', 'furnished', 'air_conditioning', 'central_heating',
  'gas', 'appliances', 'view', 'pets_allowed', 'security', 'garden',
]

const conditionFactor: Record<Condition, number> = {
  designer: 1.25, renovated: 1.08, good: 1, needs_renovation: 0.82, white_frame: 0.88,
}

const roundTo = (v: number, step: number) => Math.max(step, Math.round(v / step) * step)

const DAY = 86_400_000
const NOW = Date.now()

function typeLabel(type: PropertyType, rooms: number, area: number, land?: number): Localized {
  switch (type) {
    case 'apartment':
      return s(`${rooms}-room apartment, ${area} m²`, `${rooms} սենյականոց բնակարան, ${area} մ²`, `${rooms}-комнатная квартира, ${area} м²`)
    case 'house':
      return s(`House, ${area} m² on a ${land} m² plot`, `Առանձնատուն, ${area} մ², ${land} մ² հողամաս`, `Дом ${area} м² на участке ${land} м²`)
    case 'land':
      return s(`Land plot, ${land} m²`, `Հողամաս, ${land} մ²`, `Участок ${land} м²`)
    case 'commercial':
      return s(`Commercial space, ${area} m²`, `Կոմերցիոն տարածք, ${area} մ²`, `Коммерческое помещение, ${area} м²`)
  }
}

const condText: Record<Condition, Localized> = {
  designer: s('a designer renovation', 'դիզայներական վերանորոգում', 'дизайнерский ремонт'),
  renovated: s('a recent renovation', 'նոր վերանորոգում', 'свежий ремонт'),
  good: s('a well-kept interior', 'լավ պահպանված ինտերիեր', 'ухоженный интерьер'),
  needs_renovation: s('room to renovate to your taste', 'հնարավորություն վերանորոգելու ձեր ճաշակով', 'возможность сделать ремонт на свой вкус'),
  white_frame: s('a white-frame finish, ready for your design', '«սպիտակ կարկաս»՝ պատրաստ ձեր դիզայնին', '«белый каркас», готовый под ваш дизайн'),
}

function describe(l: Omit<Listing, 'description' | 'title'>, districtName: Localized): Localized {
  const c = condText[l.condition]
  if (l.type === 'land') {
    return s(
      `A ${l.landM2} m² plot in ${districtName.en} with road access and utilities nearby. Suitable for a private house or a small development.`,
      `${l.landM2} մ² հողամաս ${districtName.hy}ում՝ ճանապարհով և մոտակա կոմունիկացիաներով։ Հարմար է առանձնատան կամ փոքր կառուցապատման համար։`,
      `Участок ${l.landM2} м² (${districtName.ru}) с подъездной дорогой и коммуникациями рядом. Подходит для частного дома или небольшой застройки.`,
    )
  }
  if (l.type === 'commercial') {
    return s(
      `Street-level commercial space in ${districtName.en}, ${l.areaM2} m² with ${c.en}. Good visibility and foot traffic; suitable for retail, an office or a café.`,
      `Կոմերցիոն տարածք ${districtName.hy}ում, ${l.areaM2} մ², ${c.hy}։ Լավ տեսանելիություն և անցորդների հոսք․ հարմար է խանութի, գրասենյակի կամ սրճարանի համար։`,
      `Коммерческое помещение (${districtName.ru}), ${l.areaM2} м², ${c.ru}. Хорошая видимость и проходимость; подходит под магазин, офис или кафе.`,
    )
  }
  const floor =
    l.floor && l.floorsTotal
      ? s(` on floor ${l.floor} of ${l.floorsTotal}`, `, ${l.floorsTotal} հարկանի շենքի ${l.floor}-րդ հարկում`, `, ${l.floor}-й этаж из ${l.floorsTotal}`)
      : s('', '', '')
  const dealLine =
    l.deal === 'daily'
      ? s(' Fresh linen, Wi-Fi and self check-in are included.', ' Ներառված են մաքուր սպիտակեղեն, Wi-Fi և ինքնուրույն մուտք։', ' Включены свежее бельё, Wi-Fi и самостоятельное заселение.')
      : l.deal === 'rent'
        ? s(' Available for long-term rent; utilities are paid separately.', ' Տրվում է երկարաժամկետ վարձով, կոմունալները վճարվում են առանձին։', ' Сдаётся на длительный срок, коммунальные платежи оплачиваются отдельно.')
        : s(' All documents are ready for a quick sale.', ' Բոլոր փաստաթղթերը պատրաստ են արագ գործարքի համար։', ' Все документы готовы к быстрой сделке.')
  return s(
    `Bright ${l.type === 'house' ? 'house' : 'apartment'} in ${districtName.en}${floor.en}, with ${c.en}. ${l.bedrooms} bedroom${l.bedrooms === 1 ? '' : 's'}, ${l.bathrooms} bathroom${l.bathrooms === 1 ? '' : 's'} and ${l.areaM2} m² of living space.${dealLine.en}`,
    `Լուսավոր ${l.type === 'house' ? 'առանձնատուն' : 'բնակարան'} ${districtName.hy}ում${floor.hy}՝ ${c.hy}։ ${l.bedrooms} ննջասենյակ, ${l.bathrooms} սանհանգույց և ${l.areaM2} մ² բնակելի տարածք։${dealLine.hy}`,
    `Светл${l.type === 'house' ? 'ый дом' : 'ая квартира'} (${districtName.ru})${floor.ru}, ${c.ru}. Спален: ${l.bedrooms}, санузлов: ${l.bathrooms}, площадь ${l.areaM2} м².${dealLine.ru}`,
  )
}

function buildListings(): Listing[] {
  const out: Listing[] = []
  let seq = 1001
  for (const d of districts) {
    const count = plan[d.slug] ?? 0
    for (let i = 0; i < count; i++) {
      const deal: DealType = resort.has(d.slug)
        ? weighted<DealType>([['daily', 5], ['sale', 3], ['rent', 1]])
        : weighted<DealType>([['sale', 55], ['rent', 35], ['daily', d.citySlug === 'yerevan' ? 10 : 3]])
      let type: PropertyType = suburban.has(d.slug) || resort.has(d.slug)
        ? weighted<PropertyType>([['apartment', 40], ['house', 40], ['land', 12], ['commercial', 8]])
        : weighted<PropertyType>([['apartment', 75], ['house', 8], ['land', 4], ['commercial', 13]])
      if (deal === 'daily' && (type === 'land' || type === 'commercial')) type = 'apartment'
      if (deal === 'rent' && type === 'land') type = 'apartment'

      let rooms = 0, area = 0, land: number | undefined, floor: number | undefined, floorsTotal: number | undefined
      let buildingType: BuildingType | undefined, yearBuilt: number | undefined
      if (type === 'apartment') {
        rooms = weighted([[1, 18], [2, 34], [3, 30], [4, 13], [5, 5]])
        const ranges: Record<number, [number, number]> = { 1: [34, 52], 2: [50, 78], 3: [72, 112], 4: [96, 150], 5: [130, 210] }
        area = int(...ranges[rooms])
        buildingType = weighted<BuildingType>([['stone', 40], ['monolith', 40], ['panel', 20]])
        floorsTotal = buildingType === 'stone' ? int(4, 9) : buildingType === 'monolith' ? int(10, 18) : int(9, 16)
        floor = int(1, floorsTotal)
        yearBuilt = buildingType === 'stone' ? int(1950, 1988) : buildingType === 'panel' ? int(1970, 1991) : int(2008, 2025)
      } else if (type === 'house') {
        rooms = int(4, 8)
        area = int(120, 420)
        land = roundTo(between(250, 1500), 50)
        buildingType = weighted<BuildingType>([['stone', 70], ['brick', 30]])
        floorsTotal = int(1, 3)
        yearBuilt = int(1965, 2024)
      } else if (type === 'land') {
        land = roundTo(between(300, 3000), 50)
      } else {
        rooms = int(1, 6)
        area = int(40, 420)
        floor = weighted([[1, 6], [0, 2], [2, 1]])
        floorsTotal = int(2, 12)
        buildingType = weighted<BuildingType>([['stone', 50], ['monolith', 50]])
      }

      const condition: Condition = type === 'land' ? 'good'
        : yearBuilt && yearBuilt >= 2020 && rand() < 0.4 ? 'white_frame'
        : weighted<Condition>([['designer', 12], ['renovated', 40], ['good', 30], ['needs_renovation', 18]])

      const ppm = d.avgPpmUsd * between(0.85, 1.18)
      let priceUsd = 0
      if (deal === 'sale') {
        if (type === 'land') priceUsd = roundTo((land ?? 0) * d.avgPpmUsd * 0.11 * between(0.8, 1.25), 1000)
        else if (type === 'house') priceUsd = roundTo(area * ppm * 0.85 * conditionFactor[condition] + (land ?? 0) * d.avgPpmUsd * 0.05, 1000)
        else priceUsd = roundTo(area * ppm * (type === 'commercial' ? 1.15 : 1) * conditionFactor[condition], 1000)
      } else {
        const monthly = area * ppm * (type === 'commercial' ? 0.0075 : type === 'house' ? 0.0045 : 0.0058) * conditionFactor[condition]
        priceUsd = deal === 'rent' ? roundTo(Math.max(monthly, 220), 10) : roundTo(Math.max((monthly / 30) * 2.4, 28), 5)
      }

      const amenities = sample(allAmenities, int(3, 8)).filter((a) => {
        if (a === 'elevator') return type === 'apartment' && (floorsTotal ?? 0) > 5
        if (a === 'garden') return type === 'house'
        return true
      })
      if (deal === 'daily' && !amenities.includes('furnished')) amenities.push('furnished')

      const photosPool = type === 'apartment'
        ? [pick(apartmentExteriors), ...sample(apartmentInteriors, 6)]
        : type === 'house' ? [pick(houseExteriors), ...sample(apartmentInteriors, 5)]
        : type === 'land' ? sample(landPhotos, 3)
        : sample(commercialPhotos, 3)
      // Put an interior first for most apartments: it is what people click on
      if (type === 'apartment' && rand() < 0.7) photosPool.push(photosPool.shift()!)

      const daysAgo = Math.floor(Math.pow(rand(), 1.6) * 70)
      const createdAt = new Date(NOW - daysAgo * DAY - int(0, 20) * 3_600_000)
      const history: PricePoint[] = []
      const changes = rand() < 0.3 ? int(1, 3) : 0
      let p = priceUsd
      const pts: PricePoint[] = [{ date: new Date(NOW - int(0, Math.max(daysAgo, 1)) * DAY).toISOString(), priceUsd }]
      for (let c = 0; c < changes; c++) {
        p = roundTo(p * between(1.03, 1.1), deal === 'sale' ? 1000 : 5)
        pts.push({ date: new Date(createdAt.getTime() + (changes - c - 1) * 9 * DAY).toISOString(), priceUsd: p })
      }
      history.push(...pts.reverse())
      if (history.length === 1) history[0].date = createdAt.toISOString()

      const ownerListing = rand() < 0.3
      const agency = d.citySlug === 'gyumri' ? agencies[2]
        : d.citySlug === 'yerevan' ? pick([agencies[0], agencies[1], agencies[3]])
        : agencies[4]
      const agentId = ownerListing ? null : pick(agency.agentIds)
      const jitter = () => between(-0.012, 0.012)
      const location: [number, number] = [d.center[0] + jitter(), d.center[1] + jitter() * 1.3]
      const approx: [number, number] = [location[0] + between(-0.0013, 0.0013), location[1] + between(-0.0017, 0.0017)]

      const base = {
        id: String(seq++),
        isSample: true as const,
        deal,
        type,
        status: 'active' as const,
        citySlug: d.citySlug,
        districtSlug: d.slug,
        street: pick(streets[d.slug] ?? [s('', '', '')]),
        location,
        approxLocation: approx,
        showExactAddress: rand() < 0.35,
        priceUsd,
        areaM2: type === 'land' ? (land ?? 0) : area,
        landM2: land,
        rooms,
        bedrooms: type === 'apartment' || type === 'house' ? Math.max(1, rooms - 1) : 0,
        bathrooms: type === 'land' ? 0 : rooms >= 4 ? 2 : 1,
        floor,
        floorsTotal,
        buildingType,
        condition,
        ceilingHeight: type === 'land' ? undefined : Number(pick([2.7, 2.8, 3, 3.2]).toFixed(1)),
        yearBuilt,
        amenities,
        photos: photosPool,
        floorPlan: type === 'apartment' ? Math.min(rooms, 4) : undefined,
        tourUrl: rand() < 0.15 ? 'https://example.com/3d-tour' : undefined,
        priceHistory: history,
        createdAt: createdAt.toISOString(),
        updatedAt: history[history.length - 1].date,
        agentId,
        ownerName: ownerListing ? pick([s('Private owner', 'Մասնավոր սեփականատեր', 'Собственник')]) : undefined,
        ownerPhone: ownerListing ? `+374 77 000 ${String(int(100, 999))}` : undefined,
        promoted: rand() < 0.12,
        verified: rand() < 0.55,
        views: int(20, 2400),
      }
      const title = typeLabel(type, rooms, base.areaM2, land)
      out.push({ ...base, title, description: describe(base, d.name) })
    }
  }
  return out
}

export const listings: Listing[] = buildListings()
export const listingById = (id?: string) => listings.find((l) => l.id === id)
