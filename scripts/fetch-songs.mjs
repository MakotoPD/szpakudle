// Pobiera dyskografię Szpaku z Deezera i zapisuje shared/songs.json.
// Uruchom: npm run songs   (potem możesz ręcznie wyrzucić skity/intro z pliku)
import { writeFileSync } from 'node:fs'

const ARTIST_ID = 13956015 // Szpaku na Deezerze
const ORDER = { album: 0, ep: 1, single: 2 }

async function dz(path) {
  for (let i = 0; i < 5; i++) {
    const res = await fetch(`https://api.deezer.com/${path}`).then(r => r.json())
    if (!res.error) return res
    if (res.error.code !== 4) throw new Error(`${path}: ${res.error.message}`) // 4 = limit zapytań
    await new Promise(r => setTimeout(r, 2000))
  }
  throw new Error(`${path}: rate limit`)
}

// "Klama (feat. X) [prod. Y]" -> "klama", żeby złapać ten sam numer na singlu i albumie
const norm = t => t.toLowerCase().replace(/[([][^)\]]*(feat|ft\.|prod|remaster)[^)\]]*[)\]]/g, '').trim()

const albums = (await dz(`artist/${ARTIST_ID}/albums?limit=500`)).data
  .sort((a, b) => ORDER[a.record_type] - ORDER[b.record_type])

const songs = new Map()
for (const a of albums) {
  const album = await dz(`album/${a.id}`)
  for (const t of album.tracks.data) {
    const key = norm(t.title)
    if (!t.preview || songs.has(key)) continue
    const track = await dz(`track/${t.id}`)
    // Wydania na profilu artysty zawierają też cudze numery (np. składanki producentów): bierzemy tylko te ze Szpaku.
    if (!track.contributors.some(c => c.id === ARTIST_ID)) continue
    songs.set(key, {
      id: t.id,
      title: t.title,
      album: album.title,
      albumType: a.record_type,
      year: album.release_date?.startsWith('0001') ? null : album.release_date?.slice(0, 4),
      cover: album.cover_medium,
      artists: track.contributors.map(c => c.name),
    })
  }
  console.log(`${a.record_type.padEnd(6)} ${album.title} (${album.tracks.data.length})`)
}

// Gościnne zwrotki: numery innych artystów, w których Szpaku jest wśród wykonawców.
// ponytail: źródłem jest wyszukiwarka Deezera + top 100; feat, którego Deezer nie zwróci po frazie "szpaku", przepadnie.
const found = new Map()
for (let path of [`artist/${ARTIST_ID}/top?limit=100`, 'search?q=szpaku&limit=100']) {
  while (path) {
    const page = await dz(path)
    for (const t of page.data ?? []) found.set(t.id, t)
    path = page.next?.replace('https://api.deezer.com/', '')
  }
}
let feats = 0
for (const t of found.values()) {
  const key = norm(t.title)
  if (!t.preview || songs.has(key)) continue
  const track = await dz(`track/${t.id}`)
  if (!track.contributors.some(c => c.id === ARTIST_ID)) continue
  songs.set(key, {
    id: t.id,
    title: t.title,
    album: track.album.title,
    albumType: 'feat',
    year: track.release_date?.startsWith('0001') ? null : track.release_date?.slice(0, 4),
    cover: track.album.cover_medium,
    artists: track.contributors.map(c => c.name),
  })
  feats++
}
console.log(`Gościnnie: ${feats}`)

writeFileSync(new URL('../shared/songs.json', import.meta.url), JSON.stringify([...songs.values()], null, 2) + '\n')
console.log(`Zapisano ${songs.size} utworów`)
