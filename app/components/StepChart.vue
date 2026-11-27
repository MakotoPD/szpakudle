<script setup lang="ts">
// Rozkład: na którym etapie zgadnięto (counts[1..6]) i ilu nie zgadło (counts[0]).
// Jedna seria = róż; „Pudło” w szarości pieczątki PUDŁO; tabela = widok dostępny.
const props = defineProps<{ counts: number[], highlight?: number | null, caption: string, who?: string }>()

const STEPS = [0.2, 1, 2, 5, 10, 15]
const rows = computed(() => {
  const total = props.counts.reduce((a, b) => a + b, 0) || 1
  const max = Math.max(...props.counts, 1)
  return [...STEPS.map((s, i) => ({ step: i + 1, label: fmtSec(s) })), { step: 0, label: 'Pudło' }].map(r => ({
    ...r,
    n: props.counts[r.step] ?? 0,
    pct: Math.round(((props.counts[r.step] ?? 0) / total) * 100),
    w: ((props.counts[r.step] ?? 0) / max) * 100,
  }))
})
</script>

<template>
  <table class="chart">
    <caption>{{ caption }}</caption>
    <thead class="sr">
      <tr><th>Etap</th><th>Liczba</th><th>Udział</th></tr>
    </thead>
    <tbody>
      <tr
        v-for="r in rows" :key="r.step" :class="{ me: r.step === highlight, lost: r.step === 0 }"
        :title="`${r.label}: ${r.n} (${r.pct}%)`"
      >
        <th scope="row">{{ r.label }}</th>
        <td class="bar">
          <i :style="{ width: r.n ? `max(${r.w}%, 6px)` : '0' }" />
          <span v-if="r.step === highlight" class="sr">({{ who ?? 'Ty' }})</span>
        </td>
        <td class="n num">{{ r.n }}</td>
        <td class="sr">{{ r.pct }}%</td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.chart { width: 100%; border-collapse: separate; border-spacing: 0 6px; font-size: .8125rem; }
caption { text-align: left; font-weight: 800; font-size: .875rem; color: var(--ink-2); padding-bottom: 2px; }
th { width: 3.6rem; padding-left: 11px; text-align: left; font-weight: 600; color: var(--ink-3); font-variant-numeric: tabular-nums; white-space: nowrap; }
.bar { position: relative; height: 16px; padding: 0 8px 0 0; }
.bar::before { content: ''; position: absolute; inset: 1px 8px 1px 0; border-radius: 2px; background: var(--track); }
.bar i { position: relative; display: block; height: 14px; border-radius: 2px; background: var(--pink); }
.lost .bar i { background: var(--grey); }
.n { width: 3ch; text-align: right; color: var(--ink-2); font-weight: 700; }
/* wyróżniony wiersz: biały obrys + kropka */
.me th, .me .n { color: var(--ink); font-weight: 800; }
.me th::before { content: ''; display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: var(--pink); margin: 0 5px 1px -11px; }
.lost.me th::before { background: var(--grey); }
.me .bar::before { box-shadow: 0 0 0 2px var(--edge); }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
</style>
