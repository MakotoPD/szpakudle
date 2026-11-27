// GET /api/stats?date= -> ilu graczy zgadło na którym etapie (bez odpowiedzi; używa strona główna).
export default defineEventHandler(async (event) => {
  const day = await getDay(getQuery(event).date)
  return { date: day.date, number: day.number, ...(await getStats(day.date)) }
})
