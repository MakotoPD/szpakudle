// Audio trybu bez końca (tam id utworu i tak jest jawne).
export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!songById.has(id)) throw createError({ statusCode: 404 }) // nie jesteśmy otwartym proxy
  setHeader(event, 'content-type', 'audio/mpeg')
  setHeader(event, 'cache-control', 'public, max-age=86400')
  return previewAudio(id)
})
