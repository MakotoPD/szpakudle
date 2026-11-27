// POST /api/battles/:code/begin -> tryb „własne tempo”: gracz uruchamia swoją następną rundę (wtedy rusza jego zegar).
export default defineEventHandler(async (event) => {
  const b = await getBattle(getRouterParam(event, 'code'))
  if (b.status !== 'playing' || b.pace !== 'own') throw createError({ statusCode: 409 })
  if (Date.now() < b.started_at.getTime()) throw createError({ statusCode: 409, statusMessage: 'Jeszcze odliczanie' })
  const player = await getPlayer(event)
  const sql = await useDb()
  const [member] = await sql`select 1 from battle_players where code = ${b.code} and player = ${player}`
  if (!member) throw createError({ statusCode: 403, statusMessage: 'Nie jesteś w tej bitwie' })
  await closeTimedOut(b.code)
  const [{ n, open }] = await sql`
    select count(*)::int as n, count(*) filter (where step is null)::int as open
    from battle_rounds where code = ${b.code} and player = ${player}`
  if (!open && n < b.rounds) {
    await sql`insert into battle_rounds (code, player, round, started_at) values (${b.code}, ${player}, ${n}, ${new Date()}) on conflict do nothing`
  }
  return battleView(event, b.code)
})
