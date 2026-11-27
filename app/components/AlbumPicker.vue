<script setup lang="ts">
// Wybór albumów do bitwy: przycisk „Albumy” otwiera okno z okładkami do zaznaczania.
// Zaznaczona okładka = przyklejona naklejka (biały obrys, obrót, różowy ✓). Single i gościnne mają kafelki z napisem.
const selected = defineModel<string[]>({ required: true })
const dialog = ref<HTMLDialogElement>()

const pool = computed(() => songGroups.filter(g => selected.value.includes(g.name)).reduce((a, g) => a + g.count, 0))
const toggle = (name: string) => {
  selected.value = selected.value.includes(name) ? selected.value.filter(n => n !== name) : [...selected.value, name]
}
const tilt = (i: number) => `${[-2.5, 2, -1.5, 3, -3, 1.5, 2.5, -2][i % 8]}deg`
// kliknięcie w tło (poza oknem) zamyka
const onBackdrop = (e: MouseEvent) => e.target === dialog.value && dialog.value?.close()
</script>

<template>
  <div class="picker">
    <div class="summary">
      <span class="label">Albumy</span>
      <span class="num">{{ selected.length }}/{{ songGroups.length }} · {{ pool }} utworów</span>
    </div>
    <button type="button" class="btn ghost" @click="dialog?.showModal()">Wybierz albumy</button>

    <dialog ref="dialog" aria-labelledby="ap-title" @click="onBackdrop">
      <div class="sheet">
        <header>
          <div>
            <h2 id="ap-title">Wybierz albumy</h2>
            <p>Losujemy wspólny zestaw z wybranych albumów.</p>
          </div>
          <button type="button" class="close" aria-label="Zamknij" @click="dialog?.close()">
            <svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </header>
        <div class="quick">
          <button type="button" class="link" @click="selected = songGroups.map(g => g.name)">Zaznacz wszystkie</button>
          <button type="button" class="link" @click="selected = []">Odznacz wszystkie</button>
        </div>

        <ul class="grid">
          <li v-for="(g, i) in songGroups" :key="g.name">
            <button
              type="button" class="tile" :class="{ on: selected.includes(g.name) }" :style="{ '--tilt': tilt(i) }"
              :aria-pressed="selected.includes(g.name)" @click="toggle(g.name)"
            >
              <span class="art">
                <img v-if="g.cover" :src="g.cover" alt="" width="250" height="250" loading="lazy">
                <span v-else class="word">{{ g.name }}</span>
                <span class="check" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="16" height="16"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                </span>
              </span>
              <span class="name">{{ g.name }}</span>
              <span class="count num">{{ g.count }} {{ plural(g.count, 'utwór', 'utwory', 'utworów') }}</span>
            </button>
          </li>
        </ul>

        <footer>
          <span>Wybrane albumy: <b class="num">{{ selected.length }}/{{ songGroups.length }}</b> · <span class="num">{{ pool }}</span> utworów</span>
          <button type="button" class="btn" :disabled="!selected.length" @click="dialog?.close()">Gotowe</button>
        </footer>
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.picker { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.summary { display: grid; flex: 1; }
.label { font-weight: 700; font-size: .875rem; color: var(--ink-2); }
.summary .num { font-family: var(--display); font-weight: 900; font-size: 1.25rem; }

dialog {
  width: min(100% - 24px, 920px); max-height: min(100dvh - 24px, 900px); padding: 0; border: 1px solid var(--line);
  border-radius: 10px; background: var(--board); color: var(--ink); overflow: hidden;
}
dialog::backdrop { background: rgb(0 0 0 / .72); }
dialog[open] { animation: rise .35s var(--ease) both; }
.sheet { display: grid; grid-template-rows: auto auto 1fr auto; max-height: inherit; }
header { display: flex; align-items: flex-start; gap: 16px; padding: 20px 20px 8px; }
h2 { font-family: var(--display); font-weight: 900; font-size: clamp(1.75rem, 6vw, 2.5rem); text-transform: uppercase; letter-spacing: .02em; line-height: .95; }
header p { color: var(--ink-2); margin-top: 6px; }
.close { margin-left: auto; flex: none; width: 44px; height: 44px; border-radius: 50%; border: 1.5px solid var(--line); background: none; display: grid; place-items: center; }
.close:hover { border-color: var(--ink); }
.close svg { fill: none; stroke: var(--ink); stroke-width: 2.4; stroke-linecap: round; }
.quick { display: flex; gap: 18px; padding: 4px 20px 14px; }
.link { border: 0; background: none; padding: 0; color: var(--ink-2); font-weight: 700; font-size: .875rem; text-decoration: underline; text-underline-offset: 3px; }
.link:hover { color: var(--pink); }

.grid {
  list-style: none; margin: 0; padding: 10px 20px 20px; overflow-y: auto; overscroll-behavior: contain;
  display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 22px 18px;
}
.tile { width: 100%; display: grid; gap: 6px; justify-items: center; padding: 0; border: 0; background: none; color: inherit; text-align: center; cursor: pointer; }
.art { position: relative; width: 100%; aspect-ratio: 1; display: block; border-radius: 3px; transition: transform .25s var(--ease), filter .25s var(--ease); }
.art img, .word { width: 100%; height: 100%; display: block; border-radius: 3px; object-fit: cover; }
.word {
  display: grid; place-items: center; background: #050506; box-shadow: inset 0 0 0 1px var(--line);
  font-family: var(--display); font-weight: 900; font-size: clamp(1.25rem, 4vw, 1.75rem); letter-spacing: .1em; text-transform: uppercase;
}
/* niezaznaczona: wyblakła, „odklejona” */
.tile:not(.on) .art { filter: grayscale(1) brightness(.45); }
/* zaznaczona: naklejka z białym obrysem, obrotem i różowym ✓ */
.tile.on .art {
  transform: rotate(var(--tilt));
  filter: drop-shadow(2.5px 0 0 var(--edge)) drop-shadow(-2.5px 0 0 var(--edge)) drop-shadow(0 2.5px 0 var(--edge)) drop-shadow(0 -2.5px 0 var(--edge)) drop-shadow(0 8px 10px rgb(0 0 0 / .7));
}
.tile:hover:not(.on) .art { filter: grayscale(.4) brightness(.7); }
.check { position: absolute; top: 8px; right: 8px; width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; background: var(--pink); opacity: 0; transform: scale(.6); transition: opacity .2s, transform .25s var(--ease); }
.check svg { fill: none; stroke: var(--ground); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.tile.on .check { opacity: 1; transform: none; }
.tile:focus-visible { outline: none; }
.tile:focus-visible .art { outline: 2px solid var(--pink); outline-offset: 6px; }
.name { font-weight: 700; font-size: .875rem; line-height: 1.2; max-width: 100%; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.tile:not(.on) .name { color: var(--ink-3); }
.count { font-size: .75rem; color: var(--ink-3); }

footer { display: flex; align-items: center; gap: 12px; padding: 14px 20px; border-top: 1px solid var(--line); color: var(--ink-2); }
footer b { color: var(--ink); }
footer .btn { margin-left: auto; min-width: 140px; }
@media (max-width: 520px) {
  .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px 14px; padding-inline: 16px; }
  header, .quick, footer { padding-inline: 16px; }
  footer { flex-wrap: wrap; }
  footer .btn { width: 100%; }
}
</style>
