<script setup lang="ts">
import songs from '#shared/songs.json'

// Wiersze prób: tytuł strzału + naklejka-wynik przyklejana z obrotem (ruch-podpis „slap”).
const props = defineProps<{ tries: { id: number | null, state: string }[], over: boolean }>()
const STEPS = [0.2, 1, 2, 5, 10, 15]
const byId = new Map(songs.map(s => [s.id, s]))
const stamp: Record<string, string> = { ok: 'Trafione', album: 'Dobry album', bad: 'Pudło', skip: 'Pominięto' }
const rows = computed(() => (props.over ? props.tries : STEPS).map((_, i) => props.tries[i]))
</script>

<template>
  <ol class="tries" :class="{ done: over }" aria-label="Próby">
    <li v-for="(t, i) in rows" :key="i" :class="[t?.state ?? 'empty', { next: !over && i === tries.length }]">
      <span class="what">
        <template v-if="t?.id === null">—</template>
        <template v-else-if="t">{{ byId.get(t.id!)?.title }}</template>
        <template v-else-if="!over && i === tries.length">Próba {{ i + 1 }} · {{ fmtSec(STEPS[i]!) }}</template>
      </span>
      <span v-if="t" class="stamp sticker" :style="{ '--rot': `${[-3, 2.5, -1.5, 3, -2, 1.5][i]}deg` }">{{ stamp[t.state] }}</span>
    </li>
  </ol>
</template>

<style scoped>
.tries { list-style: none; margin: 0; padding: 0; display: grid; flex: 1; grid-auto-rows: minmax(44px, 1fr); align-content: start; }
.tries.done { flex: none; grid-auto-rows: 44px; }
.tries li {
  min-height: 44px; display: flex; align-items: center; gap: 10px; padding: 0 6px 0 4px;
  border-bottom: 1px solid var(--line); font-size: .9375rem;
}
.tries li:last-child { border-bottom: 0; }
.tries .what { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tries .empty { color: var(--ink-3); }
.tries .next { color: var(--ink-2); font-weight: 600; }
.tries .next .what::before { content: ''; display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: var(--pink); margin-right: 8px; }
.tries .skip .what { color: var(--ink-3); }
.tries .stamp { animation: slap .45s var(--ease) both; transform: rotate(var(--rot, -3deg)); }
.tries .ok .stamp { background: var(--pink); }
.tries .album .stamp { background: var(--violet); color: var(--ink); }
.tries .bad .stamp { background: var(--grey); }
.tries .skip .stamp { background: var(--ground); color: var(--ink-2); }
</style>
