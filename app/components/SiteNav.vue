<script setup lang="ts">
const { loggedIn, user } = useUserSession()
// Gra ustawia znak na odwłoku pająka (trafienie/pudło); na innych stronach jest ▶.
const mood = useState<'idle' | 'win' | 'lose'>('mood', () => 'idle')
const route = useRoute()
watch(() => route.path, p => p !== '/app' && (mood.value = 'idle'))
</script>

<template>
  <header class="sitenav">
    <NuxtLink to="/" class="brand" aria-label="Szpakudle: strona główna">
      <SpiderLogo class="spider sticker" :mood="mood" />
      <span class="word sticker">Szpakudle</span>
    </NuxtLink>
    <nav aria-label="Główna">
      <NuxtLink v-if="route.path !== '/app'" to="/app">Graj</NuxtLink>
      <NuxtLink to="/bitwa">Bitwa</NuxtLink>
      <NuxtLink to="/ranking">Ranking</NuxtLink>
      <NuxtLink v-if="loggedIn && user" :to="`/u/${user.nick}`" class="me" :aria-label="`Twój profil: ${user.nick}`">
        <PlayerAvatar :src="user.avatar" :nick="user.nick" :size="32" />
        <span class="nick">{{ user.nick }}</span>
      </NuxtLink>
      <a v-else href="/auth/discord" class="btn ghost login" title="Zaloguj przez Discord">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l4-4-4-4M14 12H4" /></svg>
        Zaloguj<span class="long"> przez Discord</span>
      </a>
    </nav>
  </header>
</template>

<style scoped>
.sitenav { width: min(100% - 24px, 1180px); margin: 0 auto; height: 68px; display: flex; align-items: center; gap: 12px; }
.brand { display: flex; align-items: center; gap: 4px; text-decoration: none; }
.spider { width: 48px; height: 48px; transform: rotate(-8deg); }
.word {
  font-family: var(--display); font-weight: 900; font-size: 1.5rem; line-height: 1; letter-spacing: .02em; text-transform: uppercase;
  background: var(--pink); color: var(--ground); padding: 4px 9px 2px; transform: rotate(-2.5deg);
}
nav { margin-left: auto; display: flex; align-items: center; gap: 4px; }
nav > a:not(.btn) {
  height: 40px; display: flex; align-items: center; gap: 8px; padding: 0 10px; border-radius: 6px;
  text-decoration: none; font-weight: 700; font-size: .9375rem; color: var(--ink-2);
}
nav > a:not(.btn):hover { color: var(--ink); }
nav > a.router-link-active:not(.btn) { color: var(--ink); box-shadow: inset 0 -2px 0 var(--pink); border-radius: 0; }
.login { height: 40px; padding: 0 12px; margin-left: 6px; font-size: .875rem; }
.login svg { fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
.nick { max-width: 9ch; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
@media (max-width: 480px) {
  .sitenav { gap: 4px; height: 60px; }
  .spider { width: 38px; height: 38px; }
  .word { font-size: 1.125rem; padding: 3px 6px 1px; }
  .long, .nick { display: none; }
  .login { padding: 0 10px; gap: 6px; margin-left: 2px; }
  nav { gap: 0; }
  nav > a:not(.btn) { padding: 0 7px; }
}
/* bardzo wąsko: sam pająk jako logo, żeby zmieściły się Graj/Bitwa/Ranking/Zaloguj */
@media (max-width: 420px) { .word { display: none; } }
</style>
