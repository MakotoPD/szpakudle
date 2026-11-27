<script setup lang="ts">
import songs from '#shared/songs.json'

type Song = (typeof songs)[number]
type Try = { id: number | null, state: string }
type DailyView = {
  date: string, today: string, first: string, number: number,
  guesses: Try[], step: number | null, hint: string | null, answer?: Song, stats?: { counts: number[], total: number }
}

useSeoMeta({ title: 'Graj · Szpakudle' })

const STEPS = [0.2, 1, 2, 5, 10, 15]
const byId = new Map(songs.map(s => [s.id, s]))
const typeLabel: Record<string, string> = { album: 'Album', ep: 'EP', single: 'Singiel', feat: 'Gościnnie' }
const { loggedIn } = useUserSession()
const mood = useState<'idle' | 'win' | 'lose'>('mood')

const mode = ref<'daily' | 'endless'>('daily')
const loadError = ref(false)
const busy = ref(false)

// Runda dzienna: stan i ocena strzałów z serwera (odpowiedź przychodzi dopiero po końcu).
const daily = ref<DailyView>()
// Tryb bez końca: losowanie i ocena w przeglądarce.
const endless = ref<{ song: Song, guesses: (number | null)[], hinted?: boolean }>()

const localState = (id: number | null, answer: Song) =>
  id === null ? 'skip' : id === answer.id ? 'ok' : byId.get(id)?.album === answer.album ? 'album' : 'bad'

const tries = computed<Try[]>(() => mode.value === 'daily'
  ? daily.value?.guesses ?? []
  : endless.value?.guesses.map(id => ({ id, state: localState(id, endless.value!.song) })) ?? [])
const won = computed(() => tries.value.some(t => t.state === 'ok'))
const over = computed(() => won.value || tries.value.length >= STEPS.length)
const answer = computed(() => mode.value === 'daily' ? daily.value?.answer : endless.value?.song)
const clipLen = computed(() => (over.value ? 30 : STEPS[tries.value.length]!))
const nextGain = computed(() => +(STEPS[tries.value.length + 1]! - clipLen.value).toFixed(1))
const hint = computed(() => mode.value === 'daily'
  ? daily.value?.hint ?? null
  : endless.value?.hinted ? hintText(endless.value.song) : null)
const points = computed(() => won.value ? roundScore(tries.value.length, !!hint.value) : 0)
// koszt podpowiedzi ma znaczenie tylko w dzisiejszej rundzie (ranking)
const hintCosts = computed(() => mode.value === 'daily' && daily.value?.date === daily.value?.today)

const clip = useClip(() => mode.value === 'daily'
  ? daily.value && `/api/daily/audio?date=${daily.value.date}`
  : endless.value && `/api/audio/${endless.value.song.id}`)

watch([over, won], () => (mood.value = over.value ? (won.value ? 'win' : 'lose') : 'idle'), { immediate: true })

let req = 0
async function openDay(date?: string) {
  const my = ++req
  mode.value = 'daily'
  loadError.value = false
  try {
    const d = await $fetch<DailyView>('/api/daily', { query: { date } })
    if (my === req) daily.value = d
  } catch {
    if (my === req) loadError.value = true
  }
}

function playEndless() {
  req++
  mode.value = 'endless'
  loadError.value = false
  const pool = songs.filter(s => s.id !== endless.value?.song.id)
  endless.value = { song: pool[Math.floor(Math.random() * pool.length)]!, guesses: [] }
}

async function useHint() {
  if (over.value || busy.value) return
  if (mode.value === 'endless') return endless.value && (endless.value.hinted = true)
  if (!daily.value) return
  busy.value = true
  try {
    daily.value = await $fetch<DailyView>('/api/daily/hint', { method: 'POST', body: { date: daily.value.date } })
  } catch {
    await openDay(daily.value.date)
  } finally {
    busy.value = false
  }
}

async function guess(id: number | null) {
  if (over.value || busy.value) return
  clip.stop()
  if (mode.value === 'endless') return endless.value?.guesses.push(id)
  if (!daily.value) return
  busy.value = true
  try {
    daily.value = await $fetch<DailyView>('/api/daily/guess', { method: 'POST', body: { date: daily.value.date, id } })
  } catch {
    await openDay(daily.value.date) // np. runda skończona w innej karcie
  } finally {
    busy.value = false
  }
}

const dayCode = (n: number) => `SZPK-${String(n).padStart(3, '0')}`
const dayLabel = (date: string) =>
  new Date(date).toLocaleDateString('pl', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })

openDay()
</script>

<template>
  <div class="shell">
    <nav class="modes" aria-label="Tryb gry">
      <button :aria-pressed="mode === 'daily'" @click="openDay(daily?.date)">Dzienny</button>
      <button :aria-pressed="mode === 'endless'" @click="playEndless">Bez końca</button>
    </nav>

    <div class="daybar">
      <template v-if="mode === 'daily'">
        <button
          class="round" aria-label="Poprzedni dzień"
          :disabled="!daily || daily.date <= daily.first" @click="openDay(addDays(daily!.date, -1))"
        >
          <svg viewBox="0 0 24 24" width="20" height="20"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <div class="daytext">
          <strong class="code sticker num">{{ daily ? dayCode(daily.number) : 'SZPK-…' }}</strong>
          <span>{{ daily ? `Dzień ${daily.number} · ${daily.date === daily.today ? 'dzisiaj' : dayLabel(daily.date)}` : ' ' }}</span>
        </div>
        <button
          class="round" aria-label="Następny dzień"
          :disabled="!daily || daily.date >= daily.today" @click="openDay(addDays(daily!.date, 1))"
        >
          <svg viewBox="0 0 24 24" width="20" height="20"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </template>
      <div v-else class="daytext">
        <strong class="code sticker alt">Losowy</strong>
        <span>z {{ songs.length }} utworów ze Szpaku</span>
      </div>
    </div>

    <main class="screen board">
      <ClipBar :steps="STEPS" :unlocked="over ? STEPS.length : tries.length + 1" :progress="clip.progress.value" />

      <p v-if="loadError" class="notice">
        Nie udało się pobrać rundy.
        <button class="link" @click="openDay(daily?.date)">Spróbuj ponownie</button>
      </p>

      <HintBar v-if="!over && (daily || endless)" :hint="hint" :cost="hintCosts" :disabled="busy" @use="useHint" />
      <TryRows :tries="tries" :over="over" />

      <section v-if="over && answer" class="answer" aria-live="polite">
        <p class="verdict" :class="won ? 'win' : 'lose'">
          {{ won ? `Trafione w ${tries.length}. próbie!` : 'Tym razem nie. To było:' }}
        </p>
        <div class="card">
          <img :src="answer.cover" :alt="`Okładka: ${answer.album}`" width="88" height="88">
          <div>
            <h2>{{ answer.title }}</h2>
            <p>{{ typeLabel[answer.albumType] }} · {{ answer.album }}<template v-if="answer.year"> · {{ answer.year }}</template></p>
            <p class="artists">{{ answer.artists.join(', ') }}</p>
          </div>
        </div>
        <StepChart
          v-if="mode === 'daily' && daily?.stats" class="others"
          :counts="daily.stats.counts" :highlight="daily.step"
          :caption="`Jak poszło innym · ${daily.stats.total} ${plural(daily.stats.total, 'gracz', 'gracze', 'graczy')}`"
        />
      </section>
    </main>

    <div class="deck">
      <button
        class="play" :aria-label="clip.playing.value ? 'Zatrzymaj' : `Odtwórz ${over ? 'całość' : fmtSec(clipLen)}`"
        :disabled="clip.loading.value || clip.error.value"
        @click="clip.playing.value ? clip.stop() : clip.play(clipLen)"
      >
        <svg v-if="clip.playing.value" viewBox="0 0 24 24" width="28" height="28"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
        <svg v-else viewBox="0 0 24 24" width="30" height="30"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>
      </button>
      <div class="deckinfo">
        <strong class="deckhead">
          {{ clip.error.value ? 'Brak audio' : clip.loading.value ? 'Ładuję…' : over ? 'Posłuchaj całości' : `Posłuchaj ${fmtSec(clipLen)}` }}
        </strong>
        <span v-if="!over">Próba {{ tries.length + 1 }} z {{ STEPS.length }}</span>
        <span v-else-if="mode === 'endless'">Tryb bez końca nie daje punktów</span>
        <span v-else-if="daily?.date !== daily?.today">Archiwum: bez punktów do rankingu</span>
        <span v-else-if="!points">Tym razem bez punktów</span>
        <span v-else-if="loggedIn">+{{ points }} pkt do rankingu</span>
        <span v-else><a href="/auth/discord">Zaloguj się przez Discord</a>, a +{{ points }} pkt trafi do rankingu</span>
      </div>
    </div>

    <div v-if="!over" class="controls">
      <SongSearch @pick="s => guess(s.id)" />
      <button class="btn ghost skip" :disabled="busy || !(daily || endless)" @click="guess(null)">
        Pomiń<small v-if="tries.length < STEPS.length - 1">+{{ fmtSec(nextGain) }}</small>
      </button>
    </div>
    <div v-else class="controls single">
      <button v-if="mode === 'endless'" class="btn" @click="playEndless">Następny numer</button>
      <button v-else-if="daily && daily.date > daily.first" class="btn" @click="openDay(addDays(daily.date, -1))">
        Zagraj poprzedni dzień
      </button>
      <button v-else class="btn" @click="playEndless">Graj dalej bez końca</button>
    </div>

  </div>
</template>

<style scoped>
.shell {
  width: min(100% - 24px, 452px); margin: 0 auto 12px; padding: 6px 0 12px;
  display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto auto 1fr auto auto; gap: 14px;
}

/* przełącznik trybu: aktywny tryb to naklejka, drugi to zwykły napis */
.modes { display: flex; justify-content: center; gap: 18px; padding-top: 4px; }
.modes button {
  height: 40px; padding: 0 14px; border: 0; background: none; color: var(--ink-2);
  font-family: var(--display); font-weight: 900; font-size: 1.25rem; letter-spacing: .04em; text-transform: uppercase;
}
.modes button:not([aria-pressed='true']) { outline: 1.5px dashed var(--ink-3); outline-offset: -4px; border-radius: 4px; }
.modes button:hover { color: var(--ink); outline-color: var(--ink); }
.modes button[aria-pressed='true'] {
  background: var(--pink); color: var(--ground); transform: rotate(-2deg);
  filter: drop-shadow(2px 0 0 var(--edge)) drop-shadow(-2px 0 0 var(--edge)) drop-shadow(0 2px 0 var(--edge)) drop-shadow(0 -2px 0 var(--edge)) drop-shadow(0 6px 8px rgb(0 0 0 / .7));
}

.daybar { display: flex; align-items: center; gap: 10px; min-height: 64px; }
.daytext { flex: 1; display: grid; justify-items: center; gap: 6px; }
.code {
  font-family: var(--display); font-weight: 900; font-size: 1.75rem; line-height: 1; letter-spacing: .03em;
  background: var(--violet); color: var(--ink); padding: 6px 14px 3px; transform: rotate(1.5deg);
}
.code.alt { background: var(--lilac); color: var(--ground); text-transform: uppercase; }
.daytext span { font-size: .8125rem; color: var(--ink-2); }
.round { width: 44px; height: 44px; display: grid; place-items: center; border-radius: 50%; border: 1.5px solid var(--line); background: transparent; }
.round svg { fill: none; stroke: var(--ink); stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.round:hover:not(:disabled) { border-color: var(--ink); }
.round:disabled { opacity: .3; }

.screen { display: flex; flex-direction: column; padding: 2px 16px 14px; }
/* wolne miejsce na wysokim ekranie rozkłada się na wiersze prób, ale nie wypycha sterowania pod zgięcie */

.notice { margin: 0 0 10px; padding: 10px 12px; border-radius: 6px; background: rgb(255 26 140 / .12); color: var(--ink); font-size: .9375rem; }
.link { border: 0; background: none; padding: 0; color: var(--ink); text-decoration: underline; text-underline-offset: 3px; }

.answer { margin-top: 16px; animation: rise .5s var(--ease) both; }
.verdict { margin: 0 0 12px; font-family: var(--display); font-weight: 900; font-size: 1.75rem; line-height: 1; text-transform: uppercase; letter-spacing: .02em; }
.verdict.win { color: var(--pink); }
.verdict.lose { color: var(--ink); }
.card { display: grid; grid-template-columns: 88px 1fr; gap: 14px; align-items: center; }
.card img { border-radius: 3px; display: block; transform: rotate(-2deg); filter: drop-shadow(2px 0 0 var(--edge)) drop-shadow(-2px 0 0 var(--edge)) drop-shadow(0 2px 0 var(--edge)) drop-shadow(0 -2px 0 var(--edge)) drop-shadow(0 6px 8px rgb(0 0 0 / .7)); }
.card h2 { margin: 0 0 4px; font-size: 1.25rem; font-weight: 800; line-height: 1.15; text-wrap: balance; }
.card p { margin: 0; font-size: .875rem; color: var(--ink-2); }
.card .artists { color: var(--ink); margin-top: 4px; }
.others { margin-top: 18px; padding-top: 12px; border-top: 1px solid var(--line); }

.deck { display: flex; align-items: center; gap: 18px; padding: 4px 6px; }
.deckinfo { display: grid; }
.deckhead { font-family: var(--display); font-weight: 900; font-size: 1.75rem; line-height: 1; text-transform: uppercase; letter-spacing: .02em; }
.deckinfo span { font-size: .875rem; color: var(--ink-2); margin-top: 4px; }
.deckinfo a { color: var(--ink); text-underline-offset: 3px; }

.controls { display: grid; grid-template-columns: 1fr auto; gap: 8px; }
.controls.single { grid-template-columns: 1fr; }
.skip small { font-weight: 500; color: var(--ink-2); font-variant-numeric: tabular-nums; }


@media (max-width: 599px) { .shell { min-height: calc(100dvh - 72px); } } /* nawigacja 60 px + margines */
@media (min-width: 600px) { .shell { margin: 20px auto 40px; } }
</style>
