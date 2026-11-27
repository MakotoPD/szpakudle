<script setup lang="ts">
type Row = { nick: string, avatar: string | null, points: number, games: number, wins: number }

useSeoMeta({ title: 'Ranking · Szpakudle', description: 'Kto najszybciej rozpoznaje numery Szpaku: podium i top 50.' })
const { data: rows } = await useFetch<Row[]>('/api/ranking', { default: () => [] })
const rest = computed(() => rows.value.slice(3))
</script>

<template>
  <div class="page">
    <header class="head">
      <h1>Ranking</h1>
      <p>Punkty za rundy dzienne zagrane w swoim dniu: 1. próba to 6 pkt, 2. to 5 pkt … 6. to 1 pkt, pudło 0, podpowiedź (płyta) −{{ HINT_COST }} pkt. Archiwum, tryb bez końca i bitwy się nie liczą.</p>
    </header>

    <template v-if="rows.length">
      <section class="board podium-box">
        <RankPodium :rows="rows" />
      </section>

      <section v-if="rest.length" class="board" aria-label="Miejsca 4–53">
        <ol start="4" class="list">
          <li v-for="(r, i) in rest" :key="r.nick">
            <span class="place num">{{ i + 4 }}.</span>
            <PlayerAvatar :src="r.avatar" :nick="r.nick" :size="30" />
            <NuxtLink :to="`/u/${r.nick}`" class="nick">{{ r.nick }}</NuxtLink>
            <span class="meta num" :title="`${r.wins} ${plural(r.wins, 'trafienie', 'trafienia', 'trafień')} w ${r.games} ${plural(r.games, 'dniu', 'dniach', 'dniach')}`">{{ r.wins }}/{{ r.games }}</span>
            <span class="pts num">{{ r.points }} pkt</span>
          </li>
        </ol>
      </section>
    </template>

    <section v-else class="board">
      <div class="empty">
        <SpiderLogo class="mark" />
        <h2>Ranking jest jeszcze pusty</h2>
        <p>Pierwsze punkty wpadną, gdy ktoś zalogowany przez Discord skończy dzisiejszą rundę.</p>
        <NuxtLink to="/app" class="btn">Zagraj dzisiejszą rundę</NuxtLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page { width: min(100% - 24px, 760px); margin: 8px auto 48px; display: grid; gap: 18px; }
.head h1 { display: inline-block; font-family: var(--display); font-size: clamp(2.5rem, 9vw, 3.75rem); font-weight: 900; text-transform: uppercase; letter-spacing: .02em; line-height: .95; background: var(--violet); padding: 6px 16px 0; transform: rotate(-2deg); filter: drop-shadow(2px 0 0 var(--edge)) drop-shadow(-2px 0 0 var(--edge)) drop-shadow(0 2px 0 var(--edge)) drop-shadow(0 -2px 0 var(--edge)); }
.head p { margin-top: 18px; color: var(--ink-2); max-width: 60ch; }

.podium-box { padding: 22px 14px 0; }

.list { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
.list li {
  display: grid; grid-template-columns: 3ch 30px minmax(0, 1fr) auto auto; align-items: center; gap: 10px;
  height: 46px; padding: 0 12px; border-radius: 4px; background: var(--row);
}
.place { color: var(--ink-3); font-weight: 700; text-align: right; }
.nick { font-weight: 600; text-decoration: none; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.nick:hover { color: var(--pink); }
.meta { color: var(--ink-2); font-size: .8125rem; }
.pts { color: var(--pink); font-weight: 800; min-width: 6ch; text-align: right; }

.empty { display: grid; justify-items: center; text-align: center; gap: 10px; padding: 36px 20px; }
.empty .mark { width: 84px; height: 84px; transform: rotate(-8deg); }
.empty h2 { font-family: var(--display); font-size: 1.75rem; font-weight: 900; text-transform: uppercase; letter-spacing: .02em; line-height: 1; }
.empty p { color: var(--ink-2); max-width: 44ch; }
.empty .btn { margin-top: 6px; }

@media (max-width: 480px) {
  .podium-box { padding-inline: 10px; }
  .list li { grid-template-columns: 3ch 30px minmax(0, 1fr) auto; }
  .list .meta { display: none; }
}
</style>
