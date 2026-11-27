import type { H3Event } from 'h3'

// Bitwa: ten sam zestaw utworów dla wszystkich; punkty jak w rankingu (1. próba = 6 … 6. = 1), ale NIE trafiają do rankingu.
// ponytail: stan pokoju odpytywany co ~1,5 s (polling) zamiast WebSocketów; przejdź na WS, gdy pokoje będą duże.
export const GAP = 6 // s przerwy z odpowiedzią między wspólnymi rundami
export const START_DELAY = 4 // s odliczania po starcie

export async function getBattle(code: unknown) {
  const sql = await useDb()
  const [b] = await sql`select * from battles where code = ${String(code ?? '').toUpperCase()}`
  if (!b) throw createError({ statusCode: 404, statusMessage: 'Nie ma takiej bitwy' })
  return b
}

// Wspólne rundy: wszystko wynika z czasu startu. idx < 0 = odliczanie, idx >= rounds = koniec.
export function sharedClock(b: any, now: number) {
  const T = b.time_limit * 1000
  const slot = T + GAP * 1000
  const t = now - b.started_at.getTime()
  const idx = Math.floor(t / slot)
  return { idx, phase: t < 0 ? 'countdown' : t - idx * slot < T ? 'guess' : 'reveal', roundStart: b.started_at.getTime() + idx * slot, roundEnd: b.started_at.getTime() + idx * slot + T }
}

// Rundy, którym minął czas, kończą się pudłem (0 pkt). Działa tak samo dla obu trybów.
export async function closeTimedOut(code: string) {
  const sql = await useDb()
  await sql`
    update battle_rounds r set step = 0, finished_at = r.started_at + make_interval(secs => b.time_limit)
    from battles b
    where b.code = r.code and r.code = ${code} and r.step is null
      and ${new Date()} > r.started_at + make_interval(secs => b.time_limit)`
}

// Która runda jest teraz grywalna dla gracza (i od kiedy), albo null.
export async function activeRound(b: any, player: string) {
  const sql = await useDb()
  if (b.status !== 'playing') return null
  if (b.pace === 'shared') {
    const c = sharedClock(b, Date.now())
    return c.phase === 'guess' && c.idx < b.rounds ? { round: c.idx, startedAt: new Date(c.roundStart) } : null
  }
  const [row] = await sql`select round, started_at from battle_rounds where code = ${b.code} and player = ${player} and step is null`
  return row ? { round: row.round as number, startedAt: row.started_at as Date } : null
}

export async function battleView(event: H3Event, code: unknown) {
  const sql = await useDb()
  const b = await getBattle(code)
  await closeTimedOut(b.code)
  const player = await getPlayer(event)
  const now = Date.now()
  const T = b.time_limit * 1000

  const players = await sql`select player, nick from battle_players where code = ${b.code} order by joined_at`
  const rows = await sql`select player, round, step, guesses, hint, started_at, finished_at from battle_rounds where code = ${b.code} order by round`
  const mine = rows.filter(r => r.player === player)
  const joined = players.some(p => p.player === player)
  const clock = b.status === 'playing' && b.pace === 'shared' ? sharedClock(b, now) : null

  const table = players.map((p) => {
    const rs = rows.filter(r => r.player === p.player && r.step !== null)
    // Wspólne rundy, które już minęły bez żadnego strzału, liczą się jako pudło (0), a nie „nie grał”.
    const passed = (i: number) => !!clock && (i < clock.idx || (i === clock.idx && clock.phase === 'reveal'))
    const steps = Array.from({ length: b.rounds }, (_, i) => rs.find(r => r.round === i)?.step ?? (passed(i) ? 0 : null))
    const hints = Array.from({ length: b.rounds }, (_, i) => !!rows.find(r => r.player === p.player && r.round === i)?.hint)
    return {
      nick: p.nick as string,
      me: p.player === player,
      points: rs.reduce((a, r) => a + roundScore(r.step, r.hint), 0),
      done: b.pace === 'shared' && clock ? Math.min(b.rounds, Math.max(0, clock.idx + (clock.phase === 'reveal' ? 1 : 0))) : rs.length,
      time: rs.reduce((a, r) => a + (r.finished_at - r.started_at), 0),
      steps,
      hints,
    }
  }).sort((x, y) => y.points - x.points || x.time - y.time)

  const finished = b.status === 'playing' && (clock
    ? clock.idx >= b.rounds
    : players.length > 0 && players.every(p => rows.filter(r => r.player === p.player && r.step !== null).length >= b.rounds))
  const status = finished ? 'finished' : b.status

  const tries = (row: any, answerId: number) => ((row?.guesses ?? []) as (number | null)[]).map(id => ({ id, state: guessState(id, answerId) }))

  let me: any = null
  if (joined && status === 'playing') {
    if (clock) {
      const r = clock.idx
      const row = mine.find(x => x.round === r)
      const songId = Number(b.songs[r])
      me = {
        round: r, phase: clock.phase, startsAt: clock.roundStart, deadline: clock.roundEnd, nextAt: clock.roundStart + T + GAP * 1000,
        tries: r >= 0 ? tries(row, songId) : [], step: row?.step ?? (clock.phase === 'reveal' ? 0 : null),
        hint: row?.hint ? hintText(songById.get(songId)!) : null,
        answer: clock.phase === 'reveal' ? songById.get(songId) : undefined,
      }
    } else {
      const active = mine.find(x => x.step === null)
      const done = mine.filter(x => x.step !== null)
      const last = done.at(-1)
      me = active
        ? { round: active.round, phase: 'guess', startsAt: active.started_at.getTime(), deadline: active.started_at.getTime() + T, tries: tries(active, Number(b.songs[active.round])), step: null, hint: active.hint ? hintText(songById.get(Number(b.songs[active.round]))!) : null }
        : { round: done.length, phase: 'ready', last: last && { round: last.round, step: last.step, hint: last.hint, tries: tries(last, Number(b.songs[last.round])), answer: songById.get(Number(b.songs[last.round])) } }
    }
  }

  return {
    code: b.code, status, joined, isHost: b.host === player, serverNow: now,
    startedAt: b.started_at?.getTime() ?? null,
    settings: { maxPlayers: b.max_players, rounds: b.rounds, timeLimit: b.time_limit, pace: b.pace, albums: b.albums as string[] },
    players: table, me,
    answers: status === 'finished' ? (b.songs as number[]).map(id => songById.get(Number(id))) : undefined,
  }
}

// Nick do pokoju: zalogowany ma swój z konta, gość podaje własny.
export async function battleNick(event: H3Event, given: unknown) {
  const { user } = await getUserSession(event)
  if (user) return user.nick
  const nick = String(given ?? '').trim()
  if (!/^[\p{L}\p{N}_.\- ]{2,20}$/u.test(nick)) throw createError({ statusCode: 400, statusMessage: 'Nick: 2–20 znaków' })
  return nick
}
