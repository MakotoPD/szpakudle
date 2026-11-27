// POST /api/battles/:code/start -> tylko gospodarz; bitwa rusza po krótkim odliczaniu.
export default defineEventHandler(async (event) => {
  const b = await getBattle(getRouterParam(event, 'code'))
  if (b.host !== await getPlayer(event)) throw createError({ statusCode: 403, statusMessage: 'Tylko gospodarz może zacząć' })
  if (b.status !== 'lobby') throw createError({ statusCode: 409, statusMessage: 'Bitwa już wystartowała' })
  const sql = await useDb()
  await sql`update battles set status = 'playing', started_at = ${new Date(Date.now() + START_DELAY * 1000)} where code = ${b.code}`
  return battleView(event, b.code)
})
