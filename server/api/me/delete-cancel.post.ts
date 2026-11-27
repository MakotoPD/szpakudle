// POST /api/me/delete-cancel -> anuluje zaplanowane usunięcie konta.
export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)
  const sql = await useDb()
  await sql`update users set delete_at = null where id = ${user.id}`
  return { deleteAt: null }
})
