// GET /api/ranking?limit=53 -> podium (3) + kolejne 50. Liczą się tylko rundy dzienne zagrane w swoim dniu.
export default defineEventHandler(async (event) => {
  const limit = Math.min(53, Math.max(1, Number(getQuery(event).limit) || 53))
  const sql = await useDb()
  return sql`
    select u.nick, u.avatar, ${sql.unsafe(POINTS_SQL)} as points,
      count(*)::int as games, count(*) filter (where g.step > 0)::int as wins
    from games g join users u on g.player = 'u:' || u.id
    where g.ranked
    group by u.id
    order by points desc, wins desc, games asc, lower(u.nick)
    limit ${limit}`
})
