// POST /api/daily/guess { date, id | null } -> dopisuje strzał (null = pominięcie) i zwraca stan rundy.
// Serwer pilnuje limitu 6 prób, więc nie da się przeklikać całej listy.
export default defineEventHandler(async (event) => {
  const body = await readBody<{ date?: string, id?: number | null }>(event)
  const id = body?.id == null ? null : Number(body.id)
  if (id !== null && !songById.has(id)) throw createError({ statusCode: 400, statusMessage: 'Nieznany utwór' })

  const day = await getDay(body?.date)
  const player = await getPlayer(event)
  const sql = await useDb()

  await sql.begin(async (tx) => {
    await tx`insert into games (day, player) values (${day.date}, ${player}) on conflict do nothing`
    const [game] = await tx`select guesses, step from games where day = ${day.date} and player = ${player} for update`
    if (game!.step !== null) throw createError({ statusCode: 409, statusMessage: 'Runda już zakończona' })
    const guesses = [...game!.guesses, id]
    const step = id === day.songId ? guesses.length : guesses.length >= MAX_TRIES ? 0 : null
    await tx`
      update games set guesses = ${tx.json(guesses)}, step = ${step},
        ranked = ${step !== null && day.date === warsawToday()}
      where day = ${day.date} and player = ${player}`
  })

  return gameView(event, day)
})
