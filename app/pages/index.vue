<script setup lang="ts">
type Stats = { date: string, number: number, counts: number[], total: number }
type Row = { nick: string, avatar: string | null, points: number }

useSeoMeta({
  title: 'Szpakudle: zgadnij numer Szpaku',
  description: 'Codziennie jeden numer Szpaku. Słuchasz 0,2 s, potem coraz dłużej, aż do 15 s. Ile ci wystarczy?',
  ogTitle: 'Szpakudle: zgadnij numer Szpaku',
  ogDescription: 'Codziennie jeden numer Szpaku. Ile sekund ci wystarczy?',
})

const route = useRoute()
const { loggedIn } = useUserSession()
const [{ data: stats }, { data: top }] = await Promise.all([
  useFetch<Stats>('/api/stats'),
  useFetch<Row[]>('/api/ranking', { query: { limit: 3 }, default: () => [] }),
])
const STEPS = [0.2, 1, 2, 5, 10, 15]
const today = computed(() => stats.value && new Date(stats.value.date).toLocaleDateString('pl', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }))
const solved = computed(() => (stats.value?.total ?? 0) - (stats.value?.counts[0] ?? 0))
</script>

<template>
  <div class="home">
    <p v-if="route.query.konto === 'usuniete'" class="notice" role="status">
      Twoje konto zostało usunięte. Dzięki za grę!
    </p>
    <p v-if="route.query.login === 'blad'" class="notice" role="alert">
      Logowanie przez Discord się nie udało. Spróbuj jeszcze raz.
    </p>

    <header class="hero">
      <SpiderLogo class="bigspider sticker" />
      <h1><span class="word sticker">Szpakudle</span></h1>
      <p>Codziennie jeden numer Szpaku. Ile sekund ci wystarczy?</p>
    </header>

    <div class="pair">
      <section class="board console" aria-labelledby="play-h">
        <h2 id="play-h" class="label">Dzisiejsza runda</h2>
        <div class="today">
          <strong class="code sticker num">SZPK-{{ String(stats?.number ?? 0).padStart(3, '0') }}</strong>
          <span class="date">Dzień {{ stats?.number ?? '…' }} · {{ today ?? ' ' }}</span>
          <ClipBar :steps="STEPS" :unlocked="1" :progress="0" />
        </div>
        <NuxtLink to="/app" class="go">
          <span class="play" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="34" height="34"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>
          </span>
          <span class="gotext"><strong class="gohead">Graj</strong><span>6 prób, od 0,2 s do 15 s</span></span>
        </NuxtLink>
      </section>

      <section class="board console" aria-labelledby="others-h">
        <h2 id="others-h" class="label">Jak idzie innym</h2>
        <div class="chartbox">
          <StepChart
            v-if="stats?.total" :counts="stats.counts"
            :caption="`Dziś zgadło ${solved} z ${stats.total} ${stats.total === 1 ? 'gracza' : 'graczy'}`"
          />
          <div v-else class="quiet">
            <SpiderLogo class="spider" />
            <p>Nikt jeszcze nie skończył dzisiejszej rundy. Możesz być pierwszy.</p>
          </div>
        </div>
        <div class="leaders">
          <RankPodium v-if="top.length" :rows="top" compact />
          <p v-else class="quiet-line">Ranking czeka na pierwsze punkty.</p>
          <NuxtLink to="/ranking" class="more">Pełny ranking</NuxtLink>
        </div>
      </section>
    </div>

    <section class="rules" aria-labelledby="rules-h">
      <h2 id="rules-h" class="sr">Jak grać</h2>
      <ol>
        <li><span class="step sticker num" aria-hidden="true">1</span><p><b>Słuchasz 0,2 s</b> dzisiejszego numeru.</p></li>
        <li><span class="step sticker num" aria-hidden="true">2</span><p><b>Zgadujesz albo pomijasz.</b> Każde pudło wydłuża fragment.</p></li>
        <li><span class="step sticker num" aria-hidden="true">3</span><p><b>Po 6 próbach albo trafieniu</b> widzisz utwór i wyniki innych.</p></li>
      </ol>
    </section>

    <section v-if="!loggedIn" class="board join">
      <div>
        <h2>Graj o miejsce w rankingu</h2>
        <p>Zaloguj się przez Discord. Dostaniesz nick, publiczny profil i punkty za każdą dzienną rundę: 6 pkt za trafienie w pierwszej próbie.</p>
      </div>
      <a href="/auth/discord" class="btn">Zaloguj przez Discord</a>
    </section>

  </div>
</template>

<style scoped>
.home { width: min(100% - 24px, 1120px); margin: 0 auto 40px; display: grid; gap: 32px; }
.notice { padding: 10px 14px; border-radius: 6px; background: rgb(255 26 140 / .12); color: var(--ink); }

.hero { display: grid; justify-items: center; text-align: center; padding-top: 12px; gap: 6px; }
.bigspider { width: clamp(96px, 22vw, 150px); height: auto; aspect-ratio: 1; transform: rotate(-8deg); margin-bottom: -18px; position: relative; z-index: 1; }
.hero h1 { line-height: 1; }
.word {
  display: inline-block; font-family: var(--display); font-weight: 900; text-transform: uppercase; letter-spacing: .02em;
  font-size: clamp(3.25rem, 13vw, 6.5rem); line-height: .9; background: var(--pink); color: var(--ground); padding: 8px 22px 2px; transform: rotate(-2.5deg);
}
.hero p { margin-top: 18px; font-size: clamp(1.0625rem, 2.6vw, 1.375rem); color: var(--ink-2); text-wrap: balance; }

.pair { display: grid; grid-template-columns: repeat(2, minmax(0, 520px)); justify-content: center; gap: 40px; }
.console { display: grid; gap: 14px; align-content: start; padding: 16px; }
.label { font-family: var(--display); font-weight: 900; font-size: 1.25rem; letter-spacing: .03em; text-transform: uppercase; color: var(--ink); padding: 2px 4px 0; }

.today { display: grid; justify-items: start; gap: 8px; padding: 6px 4px 0; border-bottom: 1px solid var(--line); }
.code {
  font-family: var(--display); font-weight: 900; font-size: 2.25rem; line-height: 1; letter-spacing: .03em;
  background: var(--violet); color: var(--ink); padding: 6px 14px 3px; transform: rotate(-1.5deg); margin: 4px 0 0 4px;
}
.date { color: var(--ink-2); font-size: .875rem; }
.today :deep(.clipbar) { width: 100%; }
.go { display: flex; align-items: center; gap: 22px; padding: 10px 8px; border-radius: 10px; text-decoration: none; }
.go .play { width: 112px; height: 112px; }
.go:hover .play { transform: rotate(-4deg) scale(1.03); }
.go:active .play { transform: scale(.95); }
.gotext { display: grid; }
.gohead { font-family: var(--display); font-weight: 900; font-size: 3rem; line-height: .9; text-transform: uppercase; letter-spacing: .02em; }
.gotext span { color: var(--ink-2); margin-top: 6px; }

.chartbox { padding: 0 4px 12px; border-bottom: 1px solid var(--line); }
.quiet { display: flex; align-items: center; gap: 12px; color: var(--ink-2); font-size: .9375rem; padding: 4px 2px; }
.quiet .spider { width: 48px; height: 48px; flex: none; transform: rotate(-8deg); }
.quiet-line { color: var(--ink-2); font-size: .9375rem; padding: 0 2px; }
.leaders { display: grid; gap: 10px; padding: 8px 4px 0; }
.more { justify-self: end; font-weight: 700; font-size: .875rem; color: var(--ink-2); text-underline-offset: 3px; padding: 4px 6px; }
.more:hover { color: var(--pink); }

.rules ol { list-style: none; margin: 0 auto; padding: 0; max-width: 1080px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.rules li { display: flex; align-items: baseline; gap: 14px; padding: 4px 8px; color: var(--ink-2); }
.rules b { color: var(--ink); font-weight: 800; }
.step {
  flex: none; width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; transform: translateY(-2px) rotate(-6deg);
  background: var(--pink); color: var(--ground); font-family: var(--display); font-weight: 900; font-size: 1.125rem;
}
.rules li:nth-child(2) .step { background: var(--violet); color: var(--ink); transform: translateY(-2px) rotate(5deg); }
.rules li:nth-child(3) .step { background: var(--lilac); }

.join { display: flex; align-items: center; gap: 24px; padding: 22px 24px; }
.join h2 { font-family: var(--display); font-weight: 900; font-size: 1.75rem; line-height: 1; text-transform: uppercase; letter-spacing: .02em; }
.join p { color: var(--ink-2); margin-top: 6px; max-width: 62ch; }
.join .btn { margin-left: auto; }

.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }

@media (max-width: 900px) {
  .pair { grid-template-columns: minmax(0, 520px); gap: 22px; }
  .rules ol { grid-template-columns: minmax(0, 520px); justify-content: center; gap: 12px; }
  .join { flex-direction: column; align-items: stretch; }
  .join .btn { margin-left: 0; }
}
@media (max-width: 480px) {
  .home { gap: 24px; }
  .go .play { width: 92px; height: 92px; }
  .gohead { font-size: 2.5rem; }
}
</style>
