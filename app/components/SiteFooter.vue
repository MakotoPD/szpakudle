<script setup lang="ts">
const year = new Date().getFullYear()
</script>

<template>
  <footer class="sitefooter">
    <div class="inner">
      <div class="brand">
        <NuxtLink to="/" class="logo" aria-label="Szpakudle: strona główna">
          <SpiderLogo class="spider sticker" />
          <span class="word sticker">Szpakudle</span>
        </NuxtLink>
        <p>Zgadnij numer Szpaku z fragmentu 0,2–15 s.</p>
      </div>

      <nav aria-label="Gra">
        <h2>Gra</h2>
        <NuxtLink to="/">Strona główna</NuxtLink>
        <NuxtLink to="/app">Graj</NuxtLink>
        <NuxtLink to="/bitwa">Bitwa</NuxtLink>
        <NuxtLink to="/ranking">Ranking</NuxtLink>
      </nav>

      <nav aria-label="Informacje">
        <h2>Informacje</h2>
        <NuxtLink to="/kontakt">Kontakt</NuxtLink>
        <NuxtLink to="/regulamin">Regulamin</NuxtLink>
        <NuxtLink to="/prywatnosc">Polityka prywatności</NuxtLink>
      </nav>

      <div class="support">
        <h2>Wsparcie</h2>
        <p>Szpakudle jest darmowe. Jeśli ci się podoba, możesz postawić kawę.</p>
        <a href="https://ko-fi.com/makotopd" class="btn kofi" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 8h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 9h1.5a2.5 2.5 0 0 1 0 5H16M8 3v2M12 3v2" /></svg>
          Wesprzyj na Ko-fi
        </a>
      </div>
    </div>

    <p class="fine">
      © {{ year }} Szpakudle · Twórca: <a href="https://makoto.com.pl" target="_blank" rel="noopener">Makoto</a>. Nieoficjalny projekt fanowski, niezwiązany ze Szpaku, jego wydawcą, Deezerem ani Discordem.
      Fragmenty utworów to podglądy z Deezera; prawa należą do ich właścicieli.
    </p>
  </footer>
</template>

<style scoped>
.sitefooter { margin-top: 56px; border-top: 1px solid var(--line); padding: 36px 0 28px; }
.inner {
  width: min(100% - 24px, 1120px); margin: 0 auto;
  display: grid; grid-template-columns: 1.3fr 1fr 1fr 1.3fr; gap: 28px 32px;
}
.logo { display: inline-flex; align-items: center; gap: 4px; text-decoration: none; }
.spider { width: 44px; height: 44px; transform: rotate(-8deg); }
.word {
  font-family: var(--display); font-weight: 900; font-size: 1.375rem; line-height: 1; letter-spacing: .02em; text-transform: uppercase;
  background: var(--pink); color: var(--ground); padding: 4px 9px 2px; transform: rotate(-2.5deg);
}
.brand p, .support p { margin-top: 12px; color: var(--ink-2); font-size: .875rem; max-width: 34ch; }
h2 { font-family: var(--display); font-weight: 900; font-size: 1.125rem; text-transform: uppercase; letter-spacing: .04em; margin-bottom: 10px; }
nav { display: grid; align-content: start; gap: 2px; }
nav a {
  justify-self: start; padding: 5px 0; color: var(--ink-2); text-decoration: none; font-weight: 600; font-size: .9375rem;
}
nav a:hover { color: var(--ink); text-decoration: underline; text-decoration-color: var(--pink); text-underline-offset: 4px; text-decoration-thickness: 2px; }
nav a.router-link-exact-active { color: var(--ink); }
.kofi { margin-top: 14px; }
.kofi svg { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.fine a { color: var(--ink-2); font-weight: 700; text-underline-offset: 3px; text-decoration-color: var(--pink); }
.fine a:hover { color: var(--pink); }
.fine {
  width: min(100% - 24px, 1120px); margin: 28px auto 0; padding-top: 18px; border-top: 1px solid var(--line);
  color: var(--ink-3); font-size: .75rem; line-height: 1.5;
}
@media (max-width: 860px) { .inner { grid-template-columns: 1fr 1fr; } }
@media (max-width: 480px) {
  .sitefooter { margin-top: 40px; }
  .brand, .support { grid-column: 1 / -1; }
  .kofi { width: 100%; }
}
</style>
