// POST /api/battles/:code/join { nick } -> dołączenie do pokoju przed startem.
export default defineEventHandler(async (event) => {
  const b = await getBattle(getRouterParam(event, 'code'))
  const player = await getPlayer(event)
  const nick = await battleNick(event, (await readBody<{ nick?: string }>(event))?.nick)
  const sql = await useDb()
  const [already] = await sql`select 1 from battle_players where code = ${b.code} and player = ${player}`
  if (!already) {
    if (b.status !== 'lobby') throw createError({ statusCode: 409, statusMessage: 'Bitwa już trwa' })
    const [{ n }] = await sql`select count(*)::int as n from battle_players where code = ${b.code}`
    if (n >= b.max_players) throw createError({ statusCode: 409, statusMessage: 'Pokój jest pełny' })
  }
  await sql`
    insert into battle_players (code, player, nick) values (${b.code}, ${player}, ${nick})
    on conflict (code, player) do update set nick = excluded.nick`
  return battleView(event, b.code)
})
