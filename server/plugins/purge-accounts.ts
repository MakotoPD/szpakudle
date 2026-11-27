// Co godzinę (i przy starcie) usuwamy konta, którym minął okres na rozmyślenie.
export default defineNitroPlugin(() => {
  const run = () => purgeDueAccounts().catch(e => console.error('[purge-accounts]', e))
  run()
  setInterval(run, 60 * 60 * 1000)
})
