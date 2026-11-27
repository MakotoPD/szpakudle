// POST /api/battles/:code/guess { round, id | null } -> strzał w aktywnej rundzie (serwer pilnuje czasu i limitu 6 prób).
export default defineEventHandler(async (event) => {
  const b = await getBattle(getRouterParam(event, 'code'))
  const body = await readBody<{ round?: number, id?: number | null }>(event)
  const id = body?.id == null ? null : Number(body.id)
  if (id !== null && !songById.has(id)) throw createError({ statusCode: 400, statusMessage: 'Nieznany utwór' })

  const player = await getPlayer(event)
  const sql = await useDb()
  const [member] = await sql`select 1 from battle_players where code = ${b.code} and player = ${player}`
  if (!member) throw createError({ statusCode: 403, statusMessage: 'Nie jesteś w tej bitwie' })
  await closeTimedOut(b.code)
  const active = await activeRound(b, player)
  if (!active || active.round !== Number(body?.round)) throw createError({ statusCode: 409, statusMessage: 'Ta runda się skończyła' })

  const answer = Number(b.songs[active.round])
  await sql.begin(async (tx) => {
    await tx`insert into battle_rounds (code, player, round, started_at) values (${b.code}, ${player}, ${active.round}, ${active.startedAt}) on conflict do nothing`
    const [row] = await tx`select guesses, step from battle_rounds where code = ${b.code} and player = ${player} and round = ${active.round} for update`
    if (row!.step !== null) throw createError({ statusCode: 409, statusMessage: 'Runda już rozegrana' })
    const guesses = [...row!.guesses, id]
    const step = id === answer ? guesses.length : guesses.length >= MAX_TRIES ? 0 : null
    await tx`
      update battle_rounds set guesses = ${tx.json(guesses)}, step = ${step}, finished_at = ${step === null ? null : new Date()}
      where code = ${b.code} and player = ${player} and round = ${active.round}`
  })
  return battleView(event, b.code)
})
