// GET /api/battles/:code -> stan pokoju dla tego gracza (odpytywany co ~1,5 s).
export default defineEventHandler(event => battleView(event, getRouterParam(event, 'code')))
