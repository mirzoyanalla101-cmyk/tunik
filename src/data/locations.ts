import type { City, District } from '../types'

/**
 * Locations are real places. Statistics (avgPpmUsd) and descriptive texts are
 * SAMPLE content written for development; replace with verified data.
 */
export const cities: City[] = [
  {
    slug: 'yerevan',
    name: { hy: 'Երևան', en: 'Yerevan', ru: 'Ереван' },
    region: { hy: 'Երևան', en: 'Yerevan', ru: 'Ереван' },
    center: [40.1812, 44.5136],
    zoom: 12,
    intro: {
      en: 'The capital and the largest property market in Armenia: stone buildings from the Soviet era, new monolith towers and quiet hillside houses.',
      hy: 'Մայրաքաղաքը և Հայաստանի ամենամեծ անշարժ գույքի շուկան՝ խորհրդային շրջանի քարե շենքեր, նոր մոնոլիտ աշտարակներ և հանգիստ առանձնատներ բլուրների լանջերին։',
      ru: 'Столица и крупнейший рынок недвижимости Армении: каменные дома советской эпохи, новые монолитные башни и тихие частные дома на склонах.',
    },
  },
  {
    slug: 'gyumri',
    name: { hy: 'Գյումրի', en: 'Gyumri', ru: 'Гюмри' },
    region: { hy: 'Շիրակ', en: 'Shirak', ru: 'Ширак' },
    center: [40.7894, 43.8475],
    zoom: 13,
    intro: {
      en: 'Armenia’s second city, known for black tuff architecture and some of the most affordable prices in the country.',
      hy: 'Հայաստանի երկրորդ քաղաքը՝ հայտնի սև տուֆից ճարտարապետությամբ և երկրի ամենամատչելի գներից մեկով։',
      ru: 'Второй город Армении, известный архитектурой из чёрного туфа и одними из самых доступных цен в стране.',
    },
  },
  {
    slug: 'vanadzor',
    name: { hy: 'Վանաձոր', en: 'Vanadzor', ru: 'Ванадзор' },
    region: { hy: 'Լոռի', en: 'Lori', ru: 'Лори' },
    center: [40.8128, 44.4883],
    zoom: 13,
    intro: {
      en: 'A green city in a mountain valley, popular with families looking for space at a fair price.',
      hy: 'Կանաչ քաղաք լեռնային հովտում, սիրված ընտանիքների կողմից, ովքեր տարածք են փնտրում արդար գնով։',
      ru: 'Зелёный город в горной долине, популярный у семей, которым нужен простор по разумной цене.',
    },
  },
  {
    slug: 'dilijan',
    name: { hy: 'Դիլիջան', en: 'Dilijan', ru: 'Дилижан' },
    region: { hy: 'Տավուշ', en: 'Tavush', ru: 'Тавуш' },
    center: [40.7406, 44.8631],
    zoom: 14,
    intro: {
      en: 'A forest resort town with a growing international community and strong demand for daily rentals.',
      hy: 'Անտառային առողջարանային քաղաք՝ աճող միջազգային համայնքով և օրավարձով վարձակալության մեծ պահանջարկով։',
      ru: 'Лесной курортный город с растущим международным сообществом и высоким спросом на посуточную аренду.',
    },
  },
  {
    slug: 'tsaghkadzor',
    name: { hy: 'Ծաղկաձոր', en: 'Tsaghkadzor', ru: 'Цахкадзор' },
    region: { hy: 'Կոտայք', en: 'Kotayk', ru: 'Котайк' },
    center: [40.5328, 44.72],
    zoom: 14,
    intro: {
      en: 'Armenia’s ski resort, 50 minutes from Yerevan. Chalets and apartments for weekends and holidays.',
      hy: 'Հայաստանի լեռնադահուկային հանգստավայրը՝ Երևանից 50 րոպե հեռավորության վրա։ Տնակներ և բնակարաններ հանգստյան օրերի համար։',
      ru: 'Горнолыжный курорт Армении в 50 минутах от Еревана. Шале и апартаменты для выходных и отпуска.',
    },
  },
]

const t = (en: string, hy: string, ru: string) => ({ en, hy, ru })

export const districts: District[] = [
  {
    slug: 'kentron',
    citySlug: 'yerevan',
    name: t('Kentron', 'Կենտրոն', 'Кентрон'),
    center: [40.1811, 44.5136],
    avgPpmUsd: 2950,
    intro: t(
      'The historic centre: Northern Avenue, the Opera, Cascade and the ring park. Highest prices, walkable streets and mixed old stone and new monolith buildings.',
      'Պատմական կենտրոնը՝ Հյուսիսային պողոտա, Օպերա, Կասկադ և Օղակաձև այգի։ Ամենաբարձր գները, զբոսանքի համար հարմար փողոցներ, հին քարե և նոր մոնոլիտ շենքեր։',
      'Исторический центр: Северный проспект, Опера, Каскад и кольцевой парк. Самые высокие цены, пешеходные улицы, старые каменные и новые монолитные дома.',
    ),
    traits: [t('Walkable', 'Հետիոտնային', 'Пешеходный'), t('Cafés & culture', 'Սրճարաններ և մշակույթ', 'Кафе и культура'), t('Metro', 'Մետրո', 'Метро')],
  },
  {
    slug: 'arabkir',
    citySlug: 'yerevan',
    name: t('Arabkir', 'Արաբկիր', 'Арабкир'),
    center: [40.205, 44.505],
    avgPpmUsd: 2150,
    intro: t(
      'A respected residential district north of the centre with good schools, Komitas Avenue shopping and many new buildings.',
      'Կենտրոնից հյուսիս գտնվող հեղինակավոր բնակելի թաղամաս՝ լավ դպրոցներով, Կոմիտասի պողոտայի խանութներով և նոր շենքերով։',
      'Престижный жилой район к северу от центра: хорошие школы, магазины на проспекте Комитаса, много новостроек.',
    ),
    traits: [t('Schools', 'Դպրոցներ', 'Школы'), t('New buildings', 'Նորակառույցներ', 'Новостройки'), t('Family', 'Ընտանեկան', 'Семейный')],
  },
  {
    slug: 'davtashen',
    citySlug: 'yerevan',
    name: t('Davtashen', 'Դավթաշեն', 'Давташен'),
    center: [40.226, 44.49],
    avgPpmUsd: 1450,
    intro: t(
      'A calm, compact district above the Hrazdan gorge, connected to Arabkir by the Davtashen bridge.',
      'Հանգիստ, կոմպակտ թաղամաս Հրազդանի կիրճի վերևում, Արաբկիրին միացված Դավթաշենի կամրջով։',
      'Спокойный компактный район над ущельем Раздана, соединённый с Арабкиром Давташенским мостом.',
    ),
    traits: [t('Quiet', 'Հանգիստ', 'Тихий'), t('Gorge views', 'Կիրճի տեսարան', 'Вид на ущелье')],
  },
  {
    slug: 'ajapnyak',
    citySlug: 'yerevan',
    name: t('Ajapnyak', 'Աջափնյակ', 'Аджапняк'),
    center: [40.199, 44.465],
    avgPpmUsd: 1250,
    intro: t(
      'West bank of the Hrazdan, with larger Soviet blocks, green courtyards and fair prices.',
      'Հրազդանի աջ ափը՝ խորհրդային մեծ շենքերով, կանաչ բակերով և արդար գներով։',
      'Правый берег Раздана: крупные советские дома, зелёные дворы и разумные цены.',
    ),
    traits: [t('Affordable', 'Մատչելի', 'Доступный'), t('Green courtyards', 'Կանաչ բակեր', 'Зелёные дворы')],
  },
  {
    slug: 'malatia-sebastia',
    citySlug: 'yerevan',
    name: t('Malatia-Sebastia', 'Մալաթիա-Սեբաստիա', 'Малатия-Себастия'),
    center: [40.172, 44.45],
    avgPpmUsd: 1150,
    intro: t(
      'A large western district with markets, private houses and good road links to Zvartnots airport.',
      'Մեծ արևմտյան թաղամաս՝ շուկաներով, առանձնատներով և Զվարթնոց օդանավակայան տանող լավ ճանապարհներով։',
      'Большой западный район с рынками, частными домами и удобной дорогой в аэропорт Звартноц.',
    ),
    traits: [t('Near airport', 'Օդանավակայանի մոտ', 'Рядом аэропорт'), t('Houses', 'Առանձնատներ', 'Частные дома')],
  },
  {
    slug: 'shengavit',
    citySlug: 'yerevan',
    name: t('Shengavit', 'Շենգավիթ', 'Шенгавит'),
    center: [40.15, 44.49],
    avgPpmUsd: 1100,
    intro: t(
      'Southern district around the Yerevan Lake with metro access and many renovated Soviet apartments.',
      'Հարավային թաղամաս Երևանյան լճի շուրջ՝ մետրոյով և վերանորոգված խորհրդային բնակարաններով։',
      'Южный район у Ереванского озера с метро и множеством отремонтированных квартир советской постройки.',
    ),
    traits: [t('Metro', 'Մետրո', 'Метро'), t('Lake', 'Լիճ', 'Озеро')],
  },
  {
    slug: 'erebuni',
    citySlug: 'yerevan',
    name: t('Erebuni', 'Էրեբունի', 'Эребуни'),
    center: [40.14, 44.53],
    avgPpmUsd: 950,
    intro: t(
      'The city’s oldest site, around the Erebuni fortress. Spacious flats and private houses at lower prices.',
      'Քաղաքի ամենահին վայրը՝ Էրեբունի ամրոցի շուրջ։ Ընդարձակ բնակարաններ և առանձնատներ ավելի ցածր գներով։',
      'Древнейшая часть города у крепости Эребуни. Просторные квартиры и дома по более низким ценам.',
    ),
    traits: [t('Spacious', 'Ընդարձակ', 'Просторно'), t('History', 'Պատմություն', 'История')],
  },
  {
    slug: 'nor-nork',
    citySlug: 'yerevan',
    name: t('Nor Nork', 'Նոր Նորք', 'Нор-Норк'),
    center: [40.195, 44.565],
    avgPpmUsd: 1100,
    intro: t(
      'A large eastern residential district on a plateau, with parks, schools and long-established communities.',
      'Մեծ արևելյան բնակելի թաղամաս սարահարթի վրա՝ այգիներով, դպրոցներով և վաղուց ձևավորված համայնքներով։',
      'Большой восточный жилой район на плато с парками, школами и давно сложившимися соседствами.',
    ),
    traits: [t('Parks', 'Այգիներ', 'Парки'), t('Family', 'Ընտանեկան', 'Семейный')],
  },
  {
    slug: 'kanaker-zeytun',
    citySlug: 'yerevan',
    name: t('Kanaker-Zeytun', 'Քանաքեռ-Զեյթուն', 'Канакер-Зейтун'),
    center: [40.212, 44.535],
    avgPpmUsd: 1300,
    intro: t(
      'Hillside district north-east of the centre with views of Ararat and a mix of houses and apartments.',
      'Կենտրոնից հյուսիս-արևելք գտնվող բլրալանջ թաղամաս՝ Արարատի տեսարանով, առանձնատներով և բնակարաններով։',
      'Холмистый район к северо-востоку от центра с видом на Арарат, дома и квартиры.',
    ),
    traits: [t('Ararat views', 'Արարատի տեսարան', 'Вид на Арарат'), t('Hillside', 'Բլրալանջ', 'Склоны')],
  },
  {
    slug: 'avan',
    citySlug: 'yerevan',
    name: t('Avan', 'Ավան', 'Аван'),
    center: [40.22, 44.575],
    avgPpmUsd: 1000,
    intro: t(
      'North-eastern district close to the Botanical Garden with new residential complexes and fresh air.',
      'Հյուսիս-արևելյան թաղամաս Բուսաբանական այգու մոտ՝ նոր բնակելի համալիրներով և մաքուր օդով։',
      'Северо-восточный район у Ботанического сада с новыми жилыми комплексами и чистым воздухом.',
    ),
    traits: [t('Fresh air', 'Մաքուր օդ', 'Чистый воздух'), t('New complexes', 'Նոր համալիրներ', 'Новые ЖК')],
  },
  {
    slug: 'nork-marash',
    citySlug: 'yerevan',
    name: t('Nork-Marash', 'Նորք-Մարաշ', 'Норк-Мараш'),
    center: [40.183, 44.545],
    avgPpmUsd: 1600,
    intro: t(
      'The smallest district: quiet streets of private houses and villas on the slopes above the centre.',
      'Ամենափոքր թաղամասը՝ առանձնատներով և վիլլաներով հանգիստ փողոցներ կենտրոնից վերև գտնվող լանջերին։',
      'Самый маленький район: тихие улицы с частными домами и виллами на склонах над центром.',
    ),
    traits: [t('Villas', 'Վիլլաներ', 'Виллы'), t('Quiet', 'Հանգիստ', 'Тихий')],
  },
  {
    slug: 'nubarashen',
    citySlug: 'yerevan',
    name: t('Nubarashen', 'Նուբարաշեն', 'Нубарашен'),
    center: [40.115, 44.55],
    avgPpmUsd: 600,
    intro: t(
      'Southern edge of the city with land plots and houses at the lowest prices in Yerevan.',
      'Քաղաքի հարավային ծայրամասը՝ հողամասերով և առանձնատներով Երևանի ամենացածր գներով։',
      'Южная окраина города: участки и дома по самым низким ценам в Ереване.',
    ),
    traits: [t('Land plots', 'Հողամասեր', 'Участки'), t('Lowest prices', 'Ցածր գներ', 'Низкие цены')],
  },
  {
    slug: 'kumayri',
    citySlug: 'gyumri',
    name: t('Kumayri historic district', 'Կումայրի պատմական թաղամաս', 'Исторический район Кумайри'),
    center: [40.788, 43.843],
    avgPpmUsd: 520,
    intro: t(
      'The preserved 19th-century centre of Gyumri with black tuff houses, courtyards and craft workshops.',
      'Գյումրիի պահպանված 19-րդ դարի կենտրոնը՝ սև տուֆից տներով, բակերով և արհեստանոցներով։',
      'Сохранившийся центр Гюмри XIX века: дома из чёрного туфа, дворики и мастерские.',
    ),
    traits: [t('Historic', 'Պատմական', 'Исторический'), t('Affordable', 'Մատչելի', 'Доступный')],
  },
  {
    slug: 'ani',
    citySlug: 'gyumri',
    name: t('Ani district', 'Անի թաղամաս', 'Район Ани'),
    center: [40.802, 43.84],
    avgPpmUsd: 430,
    intro: t(
      'A northern residential district of Gyumri with apartment blocks and quick access to the centre.',
      'Գյումրիի հյուսիսային բնակելի թաղամաս՝ բազմաբնակարան շենքերով և կենտրոն արագ հասնելու հնարավորությամբ։',
      'Северный жилой район Гюмри с многоквартирными домами и быстрым доступом к центру.',
    ),
    traits: [t('Apartments', 'Բնակարաններ', 'Квартиры')],
  },
  {
    slug: 'vanadzor-center',
    citySlug: 'vanadzor',
    name: t('Vanadzor centre', 'Վանաձորի կենտրոն', 'Центр Ванадзора'),
    center: [40.8128, 44.4883],
    avgPpmUsd: 480,
    intro: t(
      'Central Vanadzor around Heroes Square, the park and the Tandzut river.',
      'Վանաձորի կենտրոնը Հերոսների հրապարակի, այգու և Տանձուտ գետի շուրջ։',
      'Центр Ванадзора у площади Героев, парка и реки Тандзут.',
    ),
    traits: [t('Green', 'Կանաչ', 'Зелёный')],
  },
  {
    slug: 'dilijan-center',
    citySlug: 'dilijan',
    name: t('Dilijan centre', 'Դիլիջանի կենտրոն', 'Центр Дилижана'),
    center: [40.7406, 44.8631],
    avgPpmUsd: 1050,
    intro: t(
      'Forest views, Old Dilijan street and easy access to the national park.',
      'Անտառի տեսարաններ, Հին Դիլիջան փողոցը և ազգային պարկ հեշտ հասանելիություն։',
      'Виды на лес, улица Старый Дилижан и быстрый доступ к национальному парку.',
    ),
    traits: [t('Forest', 'Անտառ', 'Лес'), t('Daily rentals', 'Օրավարձ', 'Посуточно')],
  },
  {
    slug: 'tsaghkadzor-center',
    citySlug: 'tsaghkadzor',
    name: t('Tsaghkadzor centre', 'Ծաղկաձորի կենտրոն', 'Центр Цахкадзора'),
    center: [40.5328, 44.72],
    avgPpmUsd: 1200,
    intro: t(
      'Chalets and apartments between the Kecharis monastery and the ropeway.',
      'Տնակներ և բնակարաններ Կեչառիսի վանքի և ճոպանուղու միջև։',
      'Шале и апартаменты между монастырём Кечарис и канатной дорогой.',
    ),
    traits: [t('Ski', 'Դահուկ', 'Лыжи'), t('Weekend homes', 'Հանգստյան տներ', 'Дома для отдыха')],
  },
]

export const cityBySlug = (slug?: string) => cities.find((c) => c.slug === slug)
export const districtBySlug = (slug?: string) => districts.find((d) => d.slug === slug)
export const districtsOfCity = (citySlug: string) => districts.filter((d) => d.citySlug === citySlug)
