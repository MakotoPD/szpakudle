import songs from '#shared/songs.json'

// POST /api/battles -> tworzy pokój bitwy (twórca = gospodarz, od razu w pokoju).
export default defineEventHandler(async (event) => {
  const body = await readBody<Record<string, any>>(event) ?? {}
  const maxPlayers = Number(body.maxPlayers), rounds = Number(body.rounds), timeLimit = Number(body.timeLimit)
  const pace = body.pace === 'own' ? 'own' : 'shared'
  const albums: string[] = Array.isArray(body.albums) ? body.albums.map(String) : []
  if (!(maxPlayers >= 2 && maxPlayers <= 20)) throw createError({ statusCode: 400, statusMessage: 'Gracze: 2–20' })
  if (!(rounds >= 3 && rounds <= 20)) throw createError({ statusCode: 400, statusMessage: 'Piosenki: 3–20' })
  if (![15, 30, 45, 60, 90].includes(timeLimit)) throw createError({ statusCode: 400, statusMessage: 'Nieprawidłowy limit czasu' })

  const pool = songs.filter(s => albums.includes(groupOf(s)))
  if (pool.length < rounds) throw createError({ statusCode: 400, statusMessage: `Wybrane albumy mają tylko ${pool.length} utworów` })
  // losowanie bez powtórek (Fisher–Yates)
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j]!, pool[i]!]
  }
  const picked = pool.slice(0, rounds).map(s => s.id)

  const nick = await battleNick(event, body.nick)
  const player = await getPlayer(event)
  const sql = await useDb()
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  for (let attempt = 0; attempt < 20; attempt++) {
    const code = Array.from({ length: 6 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('')
    const [row] = await sql`
      insert into battles (code, host, max_players, rounds, time_limit, pace, albums, songs)
      values (${code}, ${player}, ${maxPlayers}, ${rounds}, ${timeLimit}, ${pace}, ${sql.json(albums)}, ${sql.json(picked)})
      on conflict do nothing returning code`
    if (row) {
      await sql`insert into battle_players (code, player, nick) values (${code}, ${player}, ${nick})`
      return { code }
    }
  }
  throw createError({ statusCode: 500 })
})
