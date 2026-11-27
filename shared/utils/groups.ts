import songs from '#shared/songs.json'

type Song = (typeof songs)[number]

// Grupy wyszukiwarki i wyboru albumów w bitwie: albumy/EP-ki osobno, single i gościnne zbiorczo.
export const groupOf = (s: Song) => ({ single: 'Single', feat: 'Gościnnie' } as Record<string, string>)[s.albumType] ?? s.album

// Wszystkie grupy w kolejności z songs.json: liczba utworów i okładka (zbiorcze grupy nie mają okładki).
export const songGroups = (() => {
  const map = new Map<string, { name: string, count: number, cover: string | null }>()
  for (const s of songs) {
    const name = groupOf(s)
    const g = map.get(name) ?? { name, count: 0, cover: name === s.album ? s.cover : null }
    g.count++
    map.set(name, g)
  }
  return [...map.values()]
})()
