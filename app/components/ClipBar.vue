<script setup lang="ts">
// Oś fragmentów w skali piosenki: szerokość paska = czas trwania fragmentu.
// Odblokowane paski to przyklejona różowa taśma; odtwarzanie dociska ją na pełny kolor.
const props = defineProps<{ steps: number[], unlocked: number, progress: number }>()

const segs = computed(() => props.steps.map((end, i) => {
  const start = props.steps[i - 1] ?? 0
  return {
    end,
    grow: end - start,
    open: i < props.unlocked,
    current: i === props.unlocked - 1,
    fill: Math.min(1, Math.max(0, (props.progress - start) / (end - start))),
  }
}))
</script>

<template>
  <div class="clipbar" role="img" :aria-label="`Odblokowane ${fmtSec(steps[unlocked - 1] ?? 0)} z ${fmtSec(steps.at(-1)!)}`">
    <div
      v-for="(s, i) in segs" :key="s.end"
      class="tape" :class="{ open: s.open, current: s.current }"
      :style="{ flexGrow: s.grow }"
    >
      <i v-if="s.fill > 0" class="press" :style="{ width: `${s.fill * 100}%` }" />
      <span class="label" :class="i % 2 ? 'up' : 'down'">{{ fmtSec(s.end) }}</span>
    </div>
  </div>
</template>

<style scoped>
.clipbar { display: flex; gap: 4px; padding: 30px 0 32px; }
.tape { position: relative; flex-basis: 0; min-width: 7px; height: 16px; }
/* kształt taśmy siedzi w ::before, żeby przycięcie nie ucinało etykiet sekund */
.tape::before { content: ''; position: absolute; inset: 0; background: var(--track); }
/* przyklejona taśma: matowy róż, krzywo ucięte końce */
.tape.open::before { background: #c8136f; clip-path: polygon(0 6%, 100% 0, 99% 94%, 1% 100%); }
.tape.open:nth-child(even)::before { clip-path: polygon(1% 0, 100% 8%, 100% 100%, 0 92%); }
/* bieżący krok: biała krawędź wokół taśmy */
.tape.current { outline: 2px solid var(--edge); outline-offset: 2px; }
/* odtwarzanie dociska taśmę: jaśniejszy róż z białym czołem */
.press { position: absolute; inset: 0 auto 0 0; background: var(--pink); box-shadow: inset -2px 0 0 var(--edge); }
.label {
  position: absolute; right: 0; transform: translateX(50%);
  font-size: .75rem; font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; color: var(--ink-3);
}
.label::before { content: ''; position: absolute; left: 50%; width: 1px; height: 6px; background: currentColor; opacity: .6; }
.label.up { bottom: calc(100% + 10px); }
.label.up::before { top: calc(100% + 2px); }
.label.down { top: calc(100% + 10px); }
.label.down::before { bottom: calc(100% + 2px); }
.tape:last-child .label { transform: none; }
.tape:last-child .label::before { left: auto; right: 0; }
.current .label { color: var(--ink); font-weight: 800; font-size: .8125rem; }
</style>
