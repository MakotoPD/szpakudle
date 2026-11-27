// GET /api/users/:nick -> publiczny profil: punkty, miejsce i rozkład prób (na którym etapie zgaduje).
export default defineEventHandler(async (event) => {
  const sql = await useDb()
  const [user] = await sql`select id, nick, avatar, delete_at, created_at::date::text as since from users where lower(nick) = lower(${getRouterParam(event, 'nick')!})`
  if (!user) throw createError({ statusCode: 404, statusMessage: 'Nie ma takiego gracza' })

  const rows = await sql`select step, count(*)::int as n from games where player = ${'u:' + user.id} and ranked group by step`
  const counts = Array<number>(MAX_TRIES + 1).fill(0)
  for (const r of rows) counts[r.step] = r.n

  const [rank] = await sql`
    select place, points from (
      select g.player, ${sql.unsafe(POINTS_SQL)} as points,
        rank() over (order by ${sql.unsafe(POINTS_SQL)} desc, count(*) filter (where g.step > 0) desc, count(*) asc)::int as place
      from games g join users u on g.player = 'u:' || u.id where g.ranked group by g.player
    ) r where player = ${'u:' + user.id}`

  // data zaplanowanego usunięcia widzi tylko właściciel konta
  const { user: me } = await getUserSession(event)
  const deleteAt = me?.id === user.id ? user.delete_at?.toISOString() ?? null : undefined
  return { nick: user.nick, avatar: user.avatar, since: user.since, counts, place: rank?.place ?? null, points: rank?.points ?? 0, deleteAt }
})
