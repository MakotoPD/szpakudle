export const DELETE_AFTER_DAYS = 14

// Usunięcie konta: kasujemy użytkownika (nick, awatar, profil), a jego rundy anonimizujemy:
// znikają z rankingu, zostają tylko w statystykach dnia i tabelach bitew jako „Usunięty gracz”.
export async function deleteAccount(id: string) {
  const sql = await useDb()
  const player = `u:${id}`
  const ghost = `x:${crypto.randomUUID()}`
  await sql.begin(async (tx) => {
    await tx`update games set player = ${ghost}, ranked = false where player = ${player}`
    await tx`update battle_rounds set player = ${ghost} where player = ${player}`
    await tx`update battle_players set player = ${ghost}, nick = 'Usunięty gracz' where player = ${player}`
    await tx`update battles set host = ${ghost} where host = ${player}`
    await tx`delete from users where id = ${id}`
  })
}

// Konta, którym minęło 14 dni od zaplanowania usunięcia.
export async function purgeDueAccounts() {
  const sql = await useDb()
  const due = await sql`select id from users where delete_at is not null and delete_at <= ${new Date()}`
  for (const u of due) await deleteAccount(u.id)
  return due.length
}
