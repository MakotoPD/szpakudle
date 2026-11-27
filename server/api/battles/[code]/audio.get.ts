// GET /api/battles/:code/audio?round=N -> fragment utworu rundy, tylko gdy ta runda już się dla gracza zaczęła.
export default defineEventHandler(async (event) => {
  const b = await getBattle(getRouterParam(event, 'code'))
  const round = Number(getQuery(event).round)
  if (!(round >= 0 && round < b.rounds) || b.status !== 'playing') throw createError({ statusCode: 404 })
  const player = await getPlayer(event)
  const sql = await useDb()
  const started = b.pace === 'shared'
    ? sharedClock(b, Date.now()).idx >= round
    : (await sql`select 1 from battle_rounds where code = ${b.code} and player = ${player} and round = ${round}`).length > 0
  if (!started) throw createError({ statusCode: 403, statusMessage: 'Runda jeszcze się nie zaczęła' })
  setHeader(event, 'content-type', 'audio/mpeg')
  setHeader(event, 'cache-control', 'private, max-age=3600')
  return previewAudio(Number(b.songs[round]))
})
