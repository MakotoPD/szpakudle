// POST /api/battles/:code/hint { round } -> podpowiedź (płyta) w aktywnej rundzie; kosztuje punkt w tej rundzie.
export default defineEventHandler(async (event) => {
  const b = await getBattle(getRouterParam(event, 'code'))
  const round = Number((await readBody<{ round?: number }>(event))?.round)
  const player = await getPlayer(event)
  const sql = await useDb()
  const [member] = await sql`select 1 from battle_players where code = ${b.code} and player = ${player}`
  if (!member) throw createError({ statusCode: 403, statusMessage: 'Nie jesteś w tej bitwie' })
  await closeTimedOut(b.code)
  const active = await activeRound(b, player)
  if (!active || active.round !== round) throw createError({ statusCode: 409, statusMessage: 'Ta runda się skończyła' })
  await sql`insert into battle_rounds (code, player, round, started_at) values (${b.code}, ${player}, ${round}, ${active.startedAt}) on conflict do nothing`
  await sql`update battle_rounds set hint = true where code = ${b.code} and player = ${player} and round = ${round} and step is null`
  return battleView(event, b.code)
})
