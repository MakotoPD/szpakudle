// Logowanie przez Discord. Nick startowy = nazwa z Discorda (oczyszczona, unikalna); gracz może ją potem zmienić.
export default defineOAuthDiscordEventHandler({
  config: { scope: ['identify'] },
  async onSuccess(event, { user: dc }) {
    const sql = await useDb()
    await purgeDueAccounts() // konto po terminie usunięcia nie może „ożyć” przy logowaniu
    const avatar = dc.avatar ? `https://cdn.discordapp.com/avatars/${dc.id}/${dc.avatar}.png?size=128` : null

    let [row] = await sql`update users set avatar = ${avatar} where id = ${dc.id} returning nick`
    const base = String(dc.username ?? '').replace(/[^\w.-]/g, '').slice(0, 16).padEnd(3, '_') || 'gracz'
    for (let i = 0; !row && i < 50; i++) {
      const nick = i ? `${base}${Math.floor(Math.random() * 9000) + 1000}` : base
      ;[row] = await sql`insert into users (id, nick, avatar) values (${dc.id}, ${nick}, ${avatar}) on conflict do nothing returning nick`
    }
    if (!row) throw createError({ statusCode: 500 })

    // Rundy zagrane na tym urządzeniu przed zalogowaniem przechodzą na konto.
    const pid = getCookie(event, 'pid')
    if (pid) {
      await sql`
        update games g set player = ${'u:' + dc.id} where player = ${'a:' + pid}
        and not exists (select 1 from games o where o.day = g.day and o.player = ${'u:' + dc.id})`
    }

    await setUserSession(event, { user: { id: String(dc.id), nick: row.nick, avatar } })
    return sendRedirect(event, '/app')
  },
  onError(event) {
    return sendRedirect(event, '/?login=blad')
  },
})
