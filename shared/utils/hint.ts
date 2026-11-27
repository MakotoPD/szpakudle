import songs from '#shared/songs.json'

type Song = (typeof songs)[number]

// Podpowiedź kosztuje punkt (nie schodzimy poniżej 0).
export const HINT_COST = 1

// Z jakiej płyty jest numer. Single i featy bez nazwy wydania, bo zwykle to po prostu tytuł utworu.
export function hintText(s: Song) {
  if (s.albumType === 'album') return `Album: ${s.album}`
  if (s.albumType === 'ep') return `EP: ${s.album}`
  if (s.albumType === 'single') return 'Singiel (osobne wydanie)'
  const host = s.artists.find(a => a.toLowerCase() !== 'szpaku')
  return host ? `Gościnnie u: ${host}` : 'Gościnnie'
}

// Punkty za rundę: 1. próba = 6 … 6. = 1, pudło = 0, minus koszt podpowiedzi.
export const roundScore = (step: number | null | undefined, hint = false) =>
  step && step > 0 ? Math.max(0, 7 - step - (hint ? HINT_COST : 0)) : 0
