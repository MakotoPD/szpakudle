import type { H3Event } from 'h3'
import songs from '#shared/songs.json'

export const songById = new Map(songs.map(s => [s.id, s]))
export const MAX_TRIES = 6

// Zalogowany gracz = konto, reszta = losowe id w ciasteczku (statystyki dnia liczą wszystkich).
export async function getPlayer(event: H3Event): Promise<string> {
  if (event.context.player) return event.context.player // raz na żądanie, nawet gdy dopiero ustawiamy ciasteczko
  const { user } = await getUserSession(event)
  let player = user && `u:${user.id}`
  if (!player) {
    let pid = getCookie(event, 'pid')
    if (!pid || !/^[0-9a-f-]{36}$/.test(pid)) {
      pid = crypto.randomUUID()
      setCookie(event, 'pid', pid, { httpOnly: true, sameSite: 'lax', secure: !import.meta.dev, maxAge: 60 * 60 * 24 * 400, path: '/' })
    }
    player = `a:${pid}`
  }
  return (event.context.player = player)
}

// Dzień + jego piosenka. Archiwum zaczyna się od pierwszego dnia w bazie (dzień publikacji gry).
export async function getDay(input?: unknown) {
  const sql = await useDb()
  const today = warsawToday()
  const date = String(input || today)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) throw createError({ statusCode: 400 })

  const [{ first }] = await sql`select coalesce(min(day), ${today}::date)::text as first from daily`
  if (date > today || date < first) throw createError({ statusCode: 404, statusMessage: 'Brak takiego dnia' })

  let [row] = await sql`select song_id from daily where day = ${date}`
  // Brak wpisu albo utwór, który wypadł z songs.json -> losujemy na nowo.
  if (!row || !songById.has(Number(row.song_id))) {
    // Bez powtórek w ostatnich ~3/4 katalogu, więc zawsze zostaje z czego losować.
    const used = await sql`select song_id from daily order by day desc limit ${Math.floor(songs.length * 0.75)}`
    const recent = new Set(used.map(r => Number(r.song_id)))
    const pool = songs.filter(s => !recent.has(s.id))
    const pick = pool[Math.floor(Math.random() * pool.length)]!
    await sql`
      insert into daily (day, song_id) values (${date}, ${pick.id})
      on conflict (day) do update set song_id = excluded.song_id
      where daily.song_id = ${row?.song_id ?? 0}`
    ;[row] = await sql`select song_id from daily where day = ${date}`
  }
  return { date, today, first, number: daysBetween(first, date) + 1, songId: Number(row!.song_id) }
}

export function guessState(id: number | null, answerId: number) {
  if (id === null) return 'skip'
  if (id === answerId) return 'ok'
  return songById.get(id)?.album === songById.get(answerId)?.album ? 'album' : 'bad'
}

// counts[0] = przegrane, counts[1..6] = trafione w danej próbie.
export async function getStats(date: string) {
  const sql = await useDb()
  const rows = await sql`select step, count(*)::int as n from games where day = ${date} and step is not null group by step`
  const counts = Array<number>(MAX_TRIES + 1).fill(0)
  for (const r of rows) counts[r.step] = r.n
  return { counts, total: counts.reduce((a, b) => a + b, 0) }
}

// Stan rundy dla klienta. Odpowiedź i statystyki dopiero po końcu gry.
export async function gameView(event: H3Event, day: Awaited<ReturnType<typeof getDay>>) {
  const sql = await useDb()
  const player = await getPlayer(event)
  const [game] = await sql`select guesses, step, hint from games where day = ${day.date} and player = ${player}`
  const guesses: (number | null)[] = game?.guesses ?? []
  const over = game?.step !== null && game?.step !== undefined
  return {
    date: day.date, today: day.today, first: day.first, number: day.number,
    guesses: guesses.map(id => ({ id, state: guessState(id, day.songId) })),
    step: over ? game!.step as number : null,
    hint: game?.hint ? hintText(songById.get(day.songId)!) : null,
    answer: over ? songById.get(day.songId) : undefined,
    stats: over ? await getStats(day.date) : undefined,
  }
}

// Punkty rankingu: 1. próba = 6 … 6. próba = 1, przegrana = 0; podpowiedź odejmuje HINT_COST (nie poniżej 0).
export const POINTS_SQL = `sum(case when g.step > 0 then greatest(7 - g.step - g.hint::int * ${HINT_COST}, 0) else 0 end)::int`
