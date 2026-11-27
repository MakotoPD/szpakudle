<script setup lang="ts">
import songs from '#shared/songs.json'

type Song = (typeof songs)[number]
const props = defineProps<{ groups?: string[] }>() // bitwa: tylko wybrane albumy
const emit = defineEmits<{ pick: [song: Song] }>()

const query = ref('')
const open = ref(false)
const active = ref(0)
const list = ref<HTMLElement>()

const plain = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/ł/gi, 'l').toLowerCase()

// Szukamy po tytule i po albumie; wyniki pogrupowane albumami (kolejność z songs.json).
const groups = computed(() => {
  const q = plain(query.value.trim())
  const map = new Map<string, Song[]>()
  for (const s of songs) {
    if (props.groups && !props.groups.includes(groupOf(s))) continue
    if (q && !plain(s.title).includes(q) && !plain(groupOf(s)).includes(q)) continue
    const g = groupOf(s)
    map.set(g, [...(map.get(g) ?? []), s])
  }
  return [...map]
})
const flat = computed(() => groups.value.flatMap(([, l]) => l))
watch(query, () => { active.value = 0; open.value = true })

function move(d: number) {
  if (!open.value) return (open.value = true)
  const n = flat.value.length
  if (!n) return
  active.value = (active.value + d + n) % n
  nextTick(() => list.value?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }))
}

function pick(s?: Song) {
  if (!s) return
  emit('pick', s)
  query.value = ''
  nextTick(() => (open.value = false))
}
</script>

<template>
  <div class="search">
    <input
      v-model="query"
      role="combobox"
      aria-label="Szukaj utworu po tytule albo albumie"
      aria-autocomplete="list"
      aria-controls="song-results"
      :aria-expanded="open"
      :aria-activedescendant="open && flat[active] ? `song-${flat[active]!.id}` : undefined"
      placeholder="Tytuł albo album…"
      autocomplete="off"
      @focus="open = true"
      @blur="open = false"
      @keydown.down.prevent="move(1)"
      @keydown.up.prevent="move(-1)"
      @keydown.enter.prevent="pick(flat[active])"
      @keydown.esc="open = false"
    >
    <div v-show="open" id="song-results" ref="list" class="results" role="listbox" aria-label="Utwory Szpaku według albumów">
      <p v-if="!groups.length" class="empty">Nic takiego u Szpaku. Spróbuj innej frazy.</p>
      <section v-for="[album, items] in groups" :key="album" role="group" :aria-label="album">
        <h3 aria-hidden="true">
          <img v-if="items[0]!.album === album" :src="items[0]!.cover.replace('250x250', '56x56')" alt="" width="24" height="24" loading="lazy">
          {{ album }}
          <small>{{ items.length }}</small>
        </h3>
        <div
          v-for="s in items" :id="`song-${s.id}`" :key="s.id"
          role="option" class="opt" :aria-selected="flat[active]?.id === s.id"
          @mousedown.prevent="pick(s)"
        >
          {{ s.title }}
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.search { position: relative; }
input {
  width: 100%; height: 48px; padding: 0 14px; border-radius: 8px; border: 1.5px solid var(--ink);
  background: var(--ground); color: var(--ink); font: inherit; font-size: 1rem;
  }
input::placeholder { color: var(--ink-3); }
input:focus-visible { outline: 2px solid var(--pink); outline-offset: 2px; }
.results {
  position: absolute; left: 0; right: 0; bottom: calc(100% + 8px); z-index: 10;
  max-height: min(55vh, 420px); overflow-y: auto; overscroll-behavior: contain;
  background: var(--board); border: 1.5px solid var(--ink); border-radius: 8px;
  box-shadow: 0 18px 40px -8px rgb(0 0 0 / .8);
}
h3 {
  position: sticky; top: 0; display: flex; align-items: center; gap: 8px;
  margin: 0; padding: 8px 12px; background: var(--row); font-family: var(--display); font-weight: 900; letter-spacing: .03em; text-transform: uppercase;
  font-size: .8125rem; color: var(--ink-2);
}
h3 img { border-radius: 4px; }
h3 small { margin-left: auto; font-weight: 500; color: var(--ink-3); font-variant-numeric: tabular-nums; }
.opt { padding: 10px 14px 10px 44px; font-size: .9375rem; cursor: pointer; }
.opt:hover, .opt[aria-selected='true'] { background: var(--row); color: var(--pink); }
.empty { margin: 0; padding: 14px; color: var(--ink-2); }
</style>
