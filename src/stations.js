export const site = 'https://www.kuzeykibrissmart.tv'
const base = import.meta.env.BASE_URL
const brt = 'Bayrak Radyo Televizyon Kurumu'
const audioFeeds = {
  bayrakradyo: 'bayrakradyo',
  bayrakinternational: 'international',
  bayrakfm: 'bayrakfm',
  bayrakklasik: 'klasik',
  bayrakturkmuzigi: 'tsm',
  bayrakradyohaber: 'haber',
}

// Stream paths and public player IDs follow the broadcaster's station directory.
function station(id, name, description, isRadio = false) {
  const logo = id === 'kibristv' ? 'ktv' : id
  const path = id === 'genctv' ? 'kibrisgenctv' : id
  const poster = isRadio ? id + '.webp' : id === 'brt2hd' ? 'girne.jpg' : 'kyrenia.jpg'
  return {
    id, name, description, isRadio,
    image: base + 'stations/' + logo + '.png',
    poster: base + 'images/' + poster,
    url: audioFeeds[id] ? 'https://brtk.net/canli-yayinlar/' :
      id === 'genctv' ? 'https://www.kibrisgenctv.com/canli-yayin' : site + '/tv/' + id,
    audio: audioFeeds[id] ? 'https://sc.brtk.net/' + audioFeeds[id] + '/;'
      : id === 'radyovatan' ? 'https://vatan.radyovatankktc.com:9200/vatan' : null,
    stream: id === 'trthaber' ? 'https://tv-trthaber.medya.trt.com.tr/master.m3u8'
      : 'https://edge.kuzeykibrissmart.tv/' + path + '/bant1/playlist.m3u8',
  }
}

export const television = [
  station('brt1hd', 'BRT 1 HD', brt),
  station('brt2hd', 'BRT 2 HD', brt),
  station('trthaber', 'TRT Haber', 'Türkiye Radyo Televizyon Kurumu'),
  station('adatv', 'Ada TV', 'Kuzey Kıbrıs'),
  station('genctv', 'Kıbrıs Genç TV', 'Kuzey Kıbrıs'),
  station('kanalt', 'Kanal T', 'Kuzey Kıbrıs'),
  station('kibristv', 'Kıbrıs TV', 'Kuzey Kıbrıs'),
  station('simtv', 'SİM TV', 'Kuzey Kıbrıs'),
  station('tv2020', 'TV 2020', 'Kuzey Kıbrıs'),
]

export const radio = [
  station('bayrakradyo', 'Bayrak Radyo', '90.6 FM', true),
  station('bayrakinternational', 'Bayrak International', '87.8 FM', true),
  station('bayrakfm', 'Bayrak FM', '92.1 FM', true),
  station('bayrakklasik', 'Bayrak Klasik', '93.4 FM', true),
  station('bayrakturkmuzigi', 'Bayrak Türk Müziği', '94.6 FM', true),
  station('bayrakradyohaber', 'Bayrak Radyo Haber', '100.1 FM', true),
  station('radyovatan', 'Radyo Vatan', '87.5 FM', true),
  station('radyoguven', 'Radyo Güven', '90.0 FM', true),
]

export const allStations = [...television, ...radio]

export function searchKey(text) {
  return text.toLocaleLowerCase('tr').normalize('NFD')
    .replace(/ı/g, 'i').replace(/[\s\p{M}]/gu, '')
}

export function linkedStation() {
  const id = new URLSearchParams(location.search).get('kanal')
  return allStations.find(s => s.id === id) || television.find(s => s.id === 'trthaber')
}
