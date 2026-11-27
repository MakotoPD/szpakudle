// POST /api/daily/hint { date } -> odsłania, z jakiej płyty jest numer dnia; zapisuje to, żeby odjąć punkt.
export default defineEventHandler(async (event) => {
  const day = await getDay((await readBody<{ date?: string }>(event))?.date)
  const player = await getPlayer(event)
  const sql = await useDb()
  await sql`insert into games (day, player) values (${day.date}, ${player}) on conflict do nothing`
  const [game] = await sql`update games set hint = true where day = ${day.date} and player = ${player} and step is null returning 1`
  if (!game) throw createError({ statusCode: 409, statusMessage: 'Runda już zakończona' })
  return gameView(event, day)
})
