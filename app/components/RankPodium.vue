<script setup lang="ts">
// Podium 2-1-3 z naklejek: 1. różowa, 2. fioletowa, 3. lila. compact = wersja na stronę główną.
type Row = { nick: string, avatar: string | null, points: number, games?: number, wins?: number }
const props = defineProps<{ rows: Row[], compact?: boolean }>()
const spots = computed(() => [props.rows[1], props.rows[0], props.rows[2]].map((r, i) => ({ r, place: [2, 1, 3][i]! })))
</script>

<template>
  <div class="podium" :class="{ compact }" role="list" aria-label="Podium">
    <div v-for="{ r, place } in spots" :key="place" class="spot" :class="`p${place}`" role="listitem">
      <template v-if="r">
        <NuxtLink :to="`/u/${r.nick}`" class="who">
          <PlayerAvatar :src="r.avatar" :nick="r.nick" :size="compact ? (place === 1 ? 44 : 36) : (place === 1 ? 76 : 60)" />
          <strong>{{ r.nick }}</strong>
        </NuxtLink>
        <span class="pts num">{{ r.points }} pkt</span>
        <span v-if="!compact && r.games !== undefined" class="meta num">
          {{ r.wins }} {{ plural(r.wins ?? 0, 'trafienie', 'trafienia', 'trafień') }} · {{ r.games }} {{ plural(r.games, 'dzień', 'dni', 'dni') }}
        </span>
      </template>
      <div v-if="r" class="pedestal sticker num" :aria-label="`${place}. miejsce`">{{ place }}</div>
    </div>
  </div>
</template>

<style scoped>
.podium { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; align-items: end; padding-bottom: 6px; }
.spot { display: grid; justify-items: center; gap: 4px; text-align: center; min-width: 0; }
.who { display: grid; justify-items: center; gap: 6px; text-decoration: none; min-width: 0; max-width: 100%; }
.who strong { font-size: 1rem; font-weight: 800; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.who:hover strong { color: var(--pink); }
.p1 .who :deep(.avatar) { box-shadow: 0 0 0 3px var(--pink); }
.pts { color: var(--pink); font-weight: 800; font-size: 1.125rem; }
.p1 .pts { font-size: 1.375rem; }
.meta { color: var(--ink-2); font-size: .8125rem; }
.pedestal {
  width: 100%; margin-top: 10px; border-radius: 4px; display: grid; place-items: start center; padding-top: 8px;
  font-family: var(--display); font-size: 2.25rem; font-weight: 900; line-height: 1; color: var(--ground);
}
.p1 .pedestal { height: 110px; background: var(--pink); transform: rotate(-1.5deg); }
.p2 .pedestal { height: 78px; background: var(--violet); color: var(--ink); transform: rotate(2deg); }
.p3 .pedestal { height: 56px; background: var(--lilac); transform: rotate(-2.5deg); }

.compact { gap: 10px; }
.compact .who strong { font-size: .875rem; }
.compact .pts, .compact .p1 .pts { font-size: .9375rem; }
.compact .pedestal { font-size: 1.5rem; padding-top: 6px; margin-top: 6px; }
.compact .p1 .pedestal { height: 64px; }
.compact .p2 .pedestal { height: 48px; }
.compact .p3 .pedestal { height: 38px; }

@media (max-width: 480px) {
  .podium { gap: 8px; }
  .who strong { font-size: .875rem; }
  .meta { font-size: .75rem; }
}
</style>
