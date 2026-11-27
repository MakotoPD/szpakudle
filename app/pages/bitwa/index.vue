<script setup lang="ts">
useSeoMeta({ title: 'Bitwa · Szpakudle', description: 'Utwórz pokój i zagraj ze znajomymi na tym samym zestawie numerów Szpaku.' })

const { loggedIn, user } = useUserSession()
const TIMES = [15, 30, 45, 60, 90]

const form = reactive({
  nick: '', maxPlayers: 8, rounds: 10, timeLimit: 45, pace: 'shared' as 'shared' | 'own',
  albums: songGroups.map(g => g.name),
})
const pool = computed(() => songGroups.filter(g => form.albums.includes(g.name)).reduce((a, g) => a + g.count, 0))
const error = ref('')
const busy = ref(false)
const joinCode = ref('')

async function create() {
  error.value = ''
  if (pool.value < form.rounds) return (error.value = `Wybrane albumy mają tylko ${pool.value} utworów.`)
  busy.value = true
  try {
    const { code } = await $fetch<{ code: string }>('/api/battles', { method: 'POST', body: form })
    await navigateTo(`/bitwa/${code}`)
  } catch (e: any) {
    error.value = e?.data?.statusMessage ?? 'Nie udało się utworzyć bitwy.'
  } finally {
    busy.value = false
  }
}

function join() {
  // przyjmujemy sam kod albo wklejony link
  const code = joinCode.value.trim().toUpperCase().split('/').pop()
  if (code) navigateTo(`/bitwa/${code}`)
}
</script>

<template>
  <div class="page">
    <header class="head">
      <h1 class="title sticker">Bitwa</h1>
      <p>Ten sam zestaw numerów dla wszystkich. Wygrywa ten, kto zgadnie z najkrótszych fragmentów. Wyniki bitew nie trafiają do rankingu.</p>
    </header>

    <form class="board join" @submit.prevent="join">
      <label for="code">Masz kod albo link do pokoju?</label>
      <div class="row">
        <input id="code" v-model="joinCode" placeholder="np. K7Q2MX" autocomplete="off" required>
        <button class="btn ghost" type="submit">Dołącz</button>
      </div>
    </form>

    <form class="board create" @submit.prevent="create">
      <h2>Nowa bitwa</h2>

      <label v-if="!loggedIn" class="field">
        <span>Twój nick w bitwie</span>
        <input v-model="form.nick" required minlength="2" maxlength="20" autocomplete="nickname">
      </label>
      <p v-else class="as">Grasz jako <b>{{ user?.nick }}</b></p>

      <div class="grid">
        <label class="field">
          <span>Maks. graczy</span>
          <input v-model.number="form.maxPlayers" type="number" min="2" max="20" required>
        </label>
        <label class="field">
          <span>Liczba piosenek</span>
          <input v-model.number="form.rounds" type="number" min="3" max="20" required>
        </label>
      </div>

      <fieldset class="field">
        <legend>Czas na rundę</legend>
        <div class="chips">
          <label v-for="t in TIMES" :key="t" class="chip" :class="{ on: form.timeLimit === t }">
            <input v-model="form.timeLimit" type="radio" name="time" :value="t">{{ t }} s
          </label>
        </div>
      </fieldset>

      <fieldset class="field">
        <legend>Tempo</legend>
        <div class="paces">
          <label class="pace" :class="{ on: form.pace === 'shared' }">
            <input v-model="form.pace" type="radio" name="pace" value="shared">
            <b>Wspólne rundy</b>
            <span>Wszyscy słuchają tego samego numeru w tym samym czasie. Runda kończy się po limicie czasu.</span>
          </label>
          <label class="pace" :class="{ on: form.pace === 'own' }">
            <input v-model="form.pace" type="radio" name="pace" value="own">
            <b>Każdy we własnym tempie</b>
            <span>Każdy gra rundy po kolei, kiedy chce; limit czasu liczy się od startu jego rundy.</span>
          </label>
        </div>
      </fieldset>

      <AlbumPicker v-model="form.albums" />

      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button class="btn big" type="submit" :disabled="busy || !form.albums.length">Utwórz bitwę</button>
    </form>
  </div>
</template>

<style scoped>
.page { width: min(100% - 24px, 680px); margin: 8px auto 48px; display: grid; gap: 18px; }
.title {
  display: inline-block; font-family: var(--display); font-weight: 900; font-size: clamp(2.5rem, 9vw, 3.75rem); line-height: .95;
  text-transform: uppercase; letter-spacing: .02em; background: var(--pink); color: var(--ground); padding: 6px 16px 0; transform: rotate(-2deg);
}
.head p { margin-top: 18px; color: var(--ink-2); max-width: 60ch; }

.join { display: grid; gap: 8px; }
.join label, .field > span, legend { font-weight: 700; font-size: .875rem; color: var(--ink-2); }
.row { display: flex; gap: 8px; }
input:not([type='radio']):not([type='checkbox']) {
  flex: 1; min-width: 0; height: 48px; padding: 0 14px; border-radius: 8px; border: 1.5px solid var(--ink);
  background: var(--ground); color: var(--ink); font: inherit;
}
#code { text-transform: uppercase; font-family: var(--display); font-weight: 900; font-size: 1.25rem; letter-spacing: .08em; }

.create { display: grid; gap: 18px; padding: 18px; }
.create h2 { font-family: var(--display); font-weight: 900; font-size: 1.75rem; text-transform: uppercase; letter-spacing: .02em; line-height: 1; }
.as { color: var(--ink-2); }
.as b { color: var(--pink); }
.field { display: grid; gap: 8px; border: 0; margin: 0; padding: 0; min-width: 0; }
legend { padding: 0; margin-bottom: 8px; display: flex; width: 100%; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

/* wybory jako naklejki: zaznaczona = różowa naklejka */
.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.chip, .pace { position: relative; cursor: pointer; }
.chip input, .pace input { position: absolute; opacity: 0; pointer-events: none; }
.chip {
  height: 40px; padding: 0 14px; display: grid; place-items: center; border-radius: 4px; box-shadow: inset 0 0 0 1.5px var(--line);
  font-family: var(--display); font-weight: 900; font-size: 1.125rem; font-variant-numeric: tabular-nums;
}
.chip.on { background: var(--pink); color: var(--ground); box-shadow: none; transform: rotate(-2deg);
  filter: drop-shadow(2px 0 0 var(--edge)) drop-shadow(-2px 0 0 var(--edge)) drop-shadow(0 2px 0 var(--edge)) drop-shadow(0 -2px 0 var(--edge)); }
.chip:has(input:focus-visible), .pace:has(input:focus-visible) { outline: 2px solid var(--pink); outline-offset: 3px; }

.paces { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.pace { display: grid; gap: 4px; padding: 12px 14px; border-radius: 6px; box-shadow: inset 0 0 0 1.5px var(--line); }
.pace b { font-family: var(--display); font-weight: 900; font-size: 1.25rem; text-transform: uppercase; letter-spacing: .02em; line-height: 1; }
.pace span { font-size: .8125rem; color: var(--ink-2); }
.pace.on { background: var(--violet); box-shadow: none; }
.pace.on span { color: var(--ink); }


.error { color: var(--ink); background: rgb(255 26 140 / .14); padding: 10px 12px; border-radius: 6px; }
.big { height: 56px; font-size: 1.0625rem; }
@media (max-width: 520px) { .paces, .grid { grid-template-columns: 1fr; } }
</style>
