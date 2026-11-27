// GET /api/daily?date=YYYY-MM-DD (domyślnie dziś) -> stan rundy gracza, bez odpowiedzi do końca gry.
export default defineEventHandler(async (event) => gameView(event, await getDay(getQuery(event).date)))
