// PATCH /api/me { nick } -> zmiana nicku zalogowanego gracza.
export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)
  const nick = String((await readBody<{ nick?: string }>(event))?.nick ?? '').trim()
  if (!/^[\w.-]{3,20}$/.test(nick)) throw createError({ statusCode: 400, statusMessage: 'Nick: 3–20 znaków, litery, cyfry, _ . -' })

  const sql = await useDb()
  try {
    await sql`update users set nick = ${nick} where id = ${user.id}`
  } catch (e: any) {
    if (e.code === '23505') throw createError({ statusCode: 409, statusMessage: 'Ten nick jest już zajęty' })
    throw e
  }
  await setUserSession(event, { user: { ...user, nick } })
  return { nick }
})
