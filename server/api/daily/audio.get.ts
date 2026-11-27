// GET /api/daily/audio?date= -> fragment piosenki dnia; id utworu nie wychodzi do klienta.
export default defineEventHandler(async (event) => {
  const day = await getDay(getQuery(event).date)
  setHeader(event, 'content-type', 'audio/mpeg')
  setHeader(event, 'cache-control', 'private, max-age=3600')
  return previewAudio(day.songId)
})
