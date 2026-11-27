// POST /api/me/delete { mode: 'later' | 'now', confirm: nick } -> usunięcie konta zalogowanego gracza.
// 'later' = za 14 dni (można anulować), 'now' = od razu i wylogowanie.
export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)
  const body = await readBody<{ mode?: string, confirm?: string }>(event)
  if (String(body?.confirm ?? '').trim().toLowerCase() !== user.nick.toLowerCase()) {
    throw createError({ statusCode: 400, statusMessage: 'Wpisz swój nick, żeby potwierdzić' })
  }
  if (body?.mode === 'now') {
    await deleteAccount(user.id)
    await clearUserSession(event)
    return { deleted: true }
  }
  const sql = await useDb()
  const deleteAt = new Date(Date.now() + DELETE_AFTER_DAYS * 864e5)
  await sql`update users set delete_at = ${deleteAt} where id = ${user.id}`
  return { deleteAt: deleteAt.toISOString() }
})
