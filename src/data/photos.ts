/**
 * SAMPLE imagery hot-linked from Unsplash (free licence) for development only.
 * Real listing photos will be uploaded by owners to Supabase Storage.
 */
const u = (id: string) => `https://images.unsplash.com/photo-${id}`

export const apartmentInteriors = [
  '1502672260266-1c1ef2d93688',
  '1560448204-e02f11c3d0e2',
  '1522708323590-d24dbb6b0267',
  '1505691938895-1758d7feb511',
  '1493809842364-78817add7ffb',
  '1484154218962-a197022b5858',
  '1586023492125-27b2c045efd7',
  '1560185007-cde436f6a4d0',
  '1600607687939-ce8a6c25118c',
  '1600210492486-724fe5c67fb0',
  '1595526114035-0d45ed16cfbf',
  '1554995207-c18c203602cb',
  '1617806118233-18e1de247200',
  '1616594039964-ae9021a400a0',
  '1615874959474-d609969a20ed',
  '1600121848594-d8644e57abab',
  '1524758631624-e2822e304c36',
  '1507089947368-19c1da9775ae',
  '1501183638710-841dd1904471',
].map(u)

export const apartmentExteriors = ['1551361415-69c87624334f', '1497215728101-856f4ea42174'].map(u)

export const houseExteriors = [
  '1512917774080-9991f1c4c750',
  '1600596542815-ffad4c1539a9',
  '1600585154340-be6161a56a0c',
  '1568605114967-8130f3a36994',
  '1570129477492-45c003edd2be',
  '1580587771525-78b9dba3b914',
  '1613490493576-7fde63acd811',
  '1600566753190-17f0baa2a6c3',
  '1600047509807-ba8f99d2cdde',
  '1449844908441-8829872d2607',
  '1494526585095-c41746248156',
  '1472224371017-08207f84aaae',
  '1464146072230-91cabc968266',
  '1430285561322-7808604715df',
  '1523217582562-09d0def993a6',
].map(u)

export const landPhotos = ['1500382017468-9049fed747ef', '1558036117-15d82a90b9b1', '1472224371017-08207f84aaae'].map(u)

export const commercialPhotos = [
  '1497366216548-37526070297c',
  '1497366811353-6870744d04b2',
  '1600573472550-8090b5e0745e',
].map(u)

export const heroPhoto = u('1560448204-e02f11c3d0e2')

/** Build a sized, cropped image URL (Unsplash supports on-the-fly resizing). */
export function img(url: string, w: number, h?: number, q = 70) {
  if (!url.includes('images.unsplash.com')) return url
  const params = new URLSearchParams({ w: String(w), q: String(q), auto: 'format', fit: 'crop' })
  if (h) params.set('h', String(h))
  return `${url}?${params.toString()}`
}

export const FALLBACK_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#EEEAE3"/><path d="M150 180l50-50 50 50v40h-100z" fill="none" stroke="#C4BCAF" stroke-width="6"/></svg>',
  )
