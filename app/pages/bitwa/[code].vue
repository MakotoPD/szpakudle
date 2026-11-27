<script setup lang="ts">
import songs from '#shared/songs.json'

type Song = (typeof songs)[number]
type Try = { id: number | null, state: string }
type Player = { nick: string, me: boolean, points: number, done: number, time: number, steps: (number | null)[], hints: boolean[] }
type Me = {
  round: number, phase: 'countdown' | 'guess' | 'reveal' | 'ready', startsAt?: number, deadline?: number, nextAt?: number,
  tries?: Try[], step?: number | null, hint?: string | null, answer?: Song, last?: { round: number, step: number, hint: boolean, tries: Try[], answer: Song }
}
type View = {
  code: string, status: 'lobby' | 'playing' | 'finished', joined: boolean, isHost: boolean, serverNow: number, startedAt: number | null,
  settings: { maxPlayers: number, rounds: number, timeLimit: number, pace: 'shared' | 'own', albums: string[] },
  players: Player[], me: Me | null, answers?: Song[]
}

const route = useRoute()
const code = String(route.params.code).toUpperCase()
useSeoMeta({ title: `Bitwa ${code} · Szpakudle` })
const { loggedIn, user } = useUserSession()

const STEPS = [0.2, 1, 2, 5, 10, 15]
const typeLabel: Record<string, string> = { album: 'Album', ep: 'EP', single: 'Singiel', feat: 'Gościnnie' }
const view = ref<View>()
const error = ref('')
const busy = ref(false)
const nick = ref('')
const copied = ref(false)
const now = ref(Date.now())
let offset = 0 // zegar serwera minus zegar przeglądarki

function apply(v: View) {
  offset = v.serverNow - Date.now()
  view.value = v
}
async function refresh() {
  try {
    apply(await $fetch<View>(`/api/battles/${code}`))
    if (error.value === 'Nie udało się połączyć.') error.value = ''
  } catch (e: any) {
    error.value = e?.data?.statusMessage ?? 'Nie udało się połączyć.'
  }
}
async function act(path: string, body?: object) {
  if (busy.value) return
  busy.value = true
  error.value = ''
  try {
    apply(await $fetch<View>(`/api/battles/${code}/${path}`, { method: 'POST', body }))
  } catch (e: any) {
    error.value = e?.data?.statusMessage ?? 'Coś poszło nie tak.'
    await refresh()
  } finally {
    busy.value = false
  }
}

let poll: ReturnType<typeof setInterval> | undefined
let tick: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  refresh()
  poll = setInterval(() => view.value?.status !== 'finished' && refresh(), 1500)
  tick = setInterval(() => (now.value = Date.now() + offset), 200)
})
onBeforeUnmount(() => { clearInterval(poll); clearInterval(tick) })

const v = computed(() => view.value)
const me = computed(() => view.value?.me ?? null)
const tries = computed<Try[]>(() => me.value?.tries ?? [])
const guessing = computed(() => me.value?.phase === 'guess' && me.value.step == null)
const secs = (t?: number) => Math.max(0, Math.ceil(((t ?? 0) - now.value) / 1000))
const timeFrac = computed(() => me.value?.deadline && me.value.startsAt
  ? Math.max(0, Math.min(1, (me.value.deadline - now.value) / (me.value.deadline - me.value.startsAt))) : 0)
const clipLen = computed(() => guessing.value ? STEPS[tries.value.length]! : 30)
const nextGain = computed(() => +(STEPS[tries.value.length + 1]! - clipLen.value).toFixed(1))

// Fragment rundy: aktywnej, odsłoniętej albo ostatnio skończonej (we własnym tempie).
const audioRound = computed(() => {
  const m = me.value
  if (!m || v.value?.status !== 'playing') return undefined
  if (m.phase === 'guess' || m.phase === 'reveal') return m.round >= 0 ? m.round : undefined
  return m.last?.round
})
const clip = useClip(() => audioRound.value === undefined ? undefined : `/api/battles/${code}/audio?round=${audioRound.value}`)

const roundResult = computed(() => {
  const m = me.value
  const r = m?.phase === 'ready' ? m.last : m
  if (!r || r.step == null) return null
  return { step: r.step, tries: r.tries ?? [], answer: r.answer, hint: !!r.hint }
})
const paceLabel = (p: string) => (p === 'own' ? 'Każdy we własnym tempie' : 'Wspólne rundy')
const stepLabel = (s: number | null) => (s === null ? '–' : s === 0 ? '✕' : `${s}.`)

async function copyLink() {
  try {
    await navigator.clipboard.writeText(location.href)
    copied.value = true
    setTimeout(() => (copied.value = false), 1800)
  } catch { /* brak uprawnień do schowka: link i tak jest w pasku adresu */ }
}
</script>

<template>
  <div class="page">
    <header class="head">
      <span class="tag sticker">Bitwa</span>
      <strong class="code sticker num">{{ code }}</strong>
      <button v-if="v?.status === 'lobby'" class="btn ghost copy" @click="copyLink">{{ copied ? 'Skopiowano' : 'Kopiuj link' }}</button>
    </header>

    <p v-if="error" class="notice" role="alert">{{ error }}</p>
    <p v-if="!v && !error" class="muted">Wczytuję bitwę…</p>

    <!-- POCZEKALNIA -->
    <template v-if="v?.status === 'lobby'">
      <section class="board">
        <ul class="settings">
          <li><b class="num">{{ v.players.length }}/{{ v.settings.maxPlayers }}</b> graczy</li>
          <li><b class="num">{{ v.settings.rounds }}</b> piosenek</li>
          <li><b class="num">{{ v.settings.timeLimit }} s</b> na rundę</li>
          <li><b>{{ paceLabel(v.settings.pace) }}</b></li>
        </ul>
        <details class="albums">
          <summary>Albumy w bitwie: {{ v.settings.albums.length }}</summary>
          <p>{{ v.settings.albums.join(' · ') }}</p>
        </details>
      </section>

      <section class="board">
        <h2>Gracze</h2>
        <ol class="players">
          <li v-for="(p, i) in v.players" :key="p.nick + i" :class="{ me: p.me }">
            <span class="nick">{{ p.nick }}</span>
            <span v-if="i === 0" class="stamp sticker host">Gospodarz</span>
            <span v-if="p.me" class="you">ty</span>
          </li>
        </ol>
      </section>

      <form v-if="!v.joined" class="board joinform" @submit.prevent="act('join', { nick })">
        <template v-if="!loggedIn">
          <label for="nick">Twój nick</label>
          <input id="nick" v-model="nick" required minlength="2" maxlength="20" autocomplete="nickname">
        </template>
        <p v-else class="muted">Dołączysz jako <b>{{ user?.nick }}</b></p>
        <button class="btn" type="submit" :disabled="busy || v.players.length >= v.settings.maxPlayers">
          {{ v.players.length >= v.settings.maxPlayers ? 'Pokój pełny' : 'Dołącz do bitwy' }}
        </button>
      </form>
      <button v-else-if="v.isHost" class="btn big" :disabled="busy" @click="act('start')">Zacznij bitwę</button>
      <p v-else class="wait">Czekamy, aż gospodarz zacznie. Wyślij znajomym link albo kod.</p>
    </template>

    <!-- GRA -->
    <template v-else-if="v?.status === 'playing'">
      <p v-if="!v.joined" class="wait">Ta bitwa już trwa. Możesz utworzyć własną na stronie <NuxtLink to="/bitwa">Bitwa</NuxtLink>.</p>

      <template v-else-if="me">
        <div v-if="me.phase === 'countdown'" class="board center">
          <p class="muted">Start za</p>
          <strong class="big-num num">{{ secs(v.startedAt ?? 0) }}</strong>
        </div>

        <template v-else>
          <div class="roundbar">
            <span class="roundno">
              Runda <b class="num">{{ Math.min(me.round + (me.phase === 'ready' ? 1 : 1), v.settings.rounds) }}</b>/<span class="num">{{ v.settings.rounds }}</span>
            </span>
            <span v-if="guessing" class="timer num" :class="{ low: secs(me.deadline) <= 5 }">{{ secs(me.deadline) }} s</span>
            <span v-else-if="me.phase !== 'ready' && me.nextAt" class="muted num">następna za {{ secs(me.nextAt) }} s</span>
          </div>
          <div v-if="guessing" class="timeline" aria-hidden="true"><i :style="{ transform: `scaleX(${timeFrac})` }" /></div>

          <main class="board screen">
            <template v-if="guessing">
              <ClipBar :steps="STEPS" :unlocked="tries.length + 1" :progress="clip.progress.value" />
              <HintBar :hint="me.hint ?? null" :cost="true" :disabled="busy" @use="act('hint', { round: me!.round })" />
              <TryRows :tries="tries" :over="false" />
            </template>

            <template v-else-if="roundResult">
              <TryRows :tries="roundResult.tries" :over="true" />
              <section v-if="roundResult.answer" class="answer">
                <p class="verdict" :class="{ win: roundResult.step > 0 }">
                  {{ roundResult.step > 0 ? `Trafione w ${roundResult.step}. próbie${roundResult.hint ? ' z podpowiedzią' : ''} · +${roundScore(roundResult.step, roundResult.hint)} pkt` : 'Pudło · 0 pkt' }}
                </p>
                <div class="card">
                  <img :src="roundResult.answer.cover" :alt="`Okładka: ${roundResult.answer.album}`" width="72" height="72">
                  <div>
                    <h3>{{ roundResult.answer.title }}</h3>
                    <p>{{ typeLabel[roundResult.answer.albumType] }} · {{ roundResult.answer.album }}</p>
                  </div>
                </div>
              </section>
              <p v-else class="muted">Twój wynik jest zapisany. Odpowiedź zobaczysz, gdy runda się skończy.</p>
            </template>

            <p v-else-if="me.phase === 'ready'" class="muted">Gotowy? Zegar ruszy, gdy zaczniesz rundę.</p>
          </main>

          <template v-if="guessing">
            <div class="deck">
              <button
                class="play" :aria-label="clip.playing.value ? 'Zatrzymaj' : `Odtwórz ${fmtSec(clipLen)}`"
                :disabled="clip.loading.value || clip.error.value"
                @click="clip.playing.value ? clip.stop() : clip.play(clipLen)"
              >
                <svg v-if="clip.playing.value" viewBox="0 0 24 24" width="28" height="28"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
                <svg v-else viewBox="0 0 24 24" width="30" height="30"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>
              </button>
              <div class="deckinfo">
                <strong class="deckhead">{{ clip.loading.value ? 'Ładuję…' : `Posłuchaj ${fmtSec(clipLen)}` }}</strong>
                <span>Próba {{ tries.length + 1 }} z {{ STEPS.length }}</span>
              </div>
            </div>
            <div class="controls">
              <SongSearch :groups="v.settings.albums" @pick="s => act('guess', { round: me!.round, id: s.id })" />
              <button class="btn ghost" :disabled="busy" @click="act('guess', { round: me!.round, id: null })">
                Pomiń<small v-if="tries.length < STEPS.length - 1">+{{ fmtSec(nextGain) }}</small>
              </button>
            </div>
          </template>

          <template v-else-if="me.phase === 'ready'">
            <button v-if="me.round < v.settings.rounds" class="btn big" :disabled="busy" @click="act('begin')">
              Zacznij rundę {{ me.round + 1 }} z {{ v.settings.rounds }}
            </button>
            <p v-else class="wait">Wszystkie rundy za tobą. Czekamy na pozostałych graczy.</p>
          </template>

          <button
            v-else-if="roundResult?.answer" class="btn ghost listen"
            :disabled="clip.loading.value" @click="clip.playing.value ? clip.stop() : clip.play(30)"
          >
            {{ clip.playing.value ? 'Zatrzymaj' : 'Posłuchaj całości' }}
          </button>
        </template>
      </template>

      <section class="board">
        <h2>Tabela</h2>
        <ol class="players score">
          <li v-for="(p, i) in v.players" :key="p.nick + i" :class="{ me: p.me }">
            <span class="place num">{{ i + 1 }}.</span>
            <span class="nick">{{ p.nick }}</span>
            <span class="meta num">{{ p.done }}/{{ v.settings.rounds }}</span>
            <span class="pts num">{{ p.points }} pkt</span>
          </li>
        </ol>
      </section>
    </template>

    <!-- WYNIKI -->
    <template v-else-if="v?.status === 'finished'">
      <section class="board results">
        <h2>Wyniki bitwy</h2>
        <RankPodium v-if="v.players.length" :rows="v.players.map(p => ({ nick: p.nick, avatar: null, points: p.points }))" compact />
        <div class="table-wrap">
          <table class="steps">
            <thead>
              <tr><th scope="col">Gracz</th><th v-for="(_, r) in v.settings.rounds" :key="r" scope="col" class="num">{{ r + 1 }}</th><th scope="col">Pkt</th></tr>
            </thead>
            <tbody>
              <tr v-for="p in v.players" :key="p.nick" :class="{ me: p.me }">
                <th scope="row">{{ p.nick }}</th>
                <td v-for="(s, r) in p.steps" :key="r" class="num" :class="{ hit: s && s > 0, miss: s === 0 }">{{ stepLabel(s) }}<sup v-if="p.hints[r] && s" title="z podpowiedzią">*</sup></td>
                <td class="pts num">{{ p.points }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="legend">Liczba to próba, w której gracz trafił; ✕ to pudło; * oznacza podpowiedź (−{{ HINT_COST }} pkt). Bitwy nie liczą się do rankingu.</p>
      </section>

      <section v-if="v.answers" class="board">
        <h2>Numery z tej bitwy</h2>
        <ol class="answers">
          <li v-for="(s, r) in v.answers" :key="r"><span class="num">{{ r + 1 }}.</span> {{ s?.title }} <small>· {{ s?.album }}</small></li>
        </ol>
      </section>
      <NuxtLink to="/bitwa" class="btn big">Nowa bitwa</NuxtLink>
    </template>
  </div>
</template>

<style scoped>
.page { width: min(100% - 24px, 520px); margin: 6px auto 48px; display: grid; gap: 14px; }
.head { display: flex; align-items: center; gap: 12px; padding: 6px 0 4px; }
.tag {
  font-family: var(--display); font-weight: 900; font-size: 1.5rem; text-transform: uppercase; letter-spacing: .02em; line-height: 1;
  background: var(--pink); color: var(--ground); padding: 5px 10px 2px; transform: rotate(-3deg);
}
.code {
  font-family: var(--display); font-weight: 900; font-size: 1.75rem; letter-spacing: .08em; line-height: 1;
  background: var(--violet); color: var(--ink); padding: 6px 12px 3px; transform: rotate(1.5deg);
}
.copy { margin-left: auto; height: 40px; font-size: .875rem; }
.notice { padding: 10px 12px; border-radius: 6px; background: rgb(255 26 140 / .14); }
.muted { color: var(--ink-2); }
.wait { color: var(--ink-2); text-align: center; padding: 8px; }
.wait a { color: var(--ink); }
h2 { font-family: var(--display); font-weight: 900; font-size: 1.375rem; text-transform: uppercase; letter-spacing: .02em; line-height: 1; margin-bottom: 10px; }

.settings { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px 18px; color: var(--ink-2); }
.settings b { color: var(--ink); }
.albums { margin-top: 10px; color: var(--ink-2); font-size: .875rem; }
.albums summary { cursor: pointer; font-weight: 700; }
.albums p { margin-top: 6px; }

.players { list-style: none; margin: 0; padding: 0; display: grid; }
.players li { display: flex; align-items: center; gap: 10px; min-height: 44px; border-bottom: 1px solid var(--line); }
.players li:last-child { border-bottom: 0; }
.players .nick { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; }
.players .me .nick { color: var(--pink); }
.host { background: var(--lilac); transform: rotate(-2deg); font-size: .8125rem; }
.you { font-size: .75rem; font-weight: 800; color: var(--ink-3); text-transform: uppercase; letter-spacing: .06em; }
.score .place { width: 2.2ch; color: var(--ink-3); font-weight: 700; text-align: right; }
.score .meta { color: var(--ink-3); font-size: .8125rem; }
.score .pts { color: var(--pink); font-weight: 800; min-width: 6ch; text-align: right; }

.joinform { display: grid; gap: 8px; }
.joinform label { font-weight: 700; font-size: .875rem; color: var(--ink-2); }
input { height: 48px; padding: 0 14px; border-radius: 8px; border: 1.5px solid var(--ink); background: var(--ground); color: var(--ink); font: inherit; }
.big { height: 56px; font-size: 1.0625rem; width: 100%; }

.center { display: grid; justify-items: center; padding: 28px; }
.big-num { font-family: var(--display); font-weight: 900; font-size: 5rem; line-height: 1; color: var(--pink); }

.roundbar { display: flex; align-items: baseline; justify-content: space-between; }
.roundno { font-family: var(--display); font-weight: 900; font-size: 1.5rem; text-transform: uppercase; letter-spacing: .02em; }
.roundno b { color: var(--pink); }
.timer { font-family: var(--display); font-weight: 900; font-size: 1.5rem; }
.timer.low { color: var(--pink); }
/* pasek czasu rundy: różowa taśma, która się skraca */
.timeline { height: 6px; background: var(--track); margin-top: -6px; }
.timeline i { display: block; height: 100%; background: var(--pink); transform-origin: left; transition: transform .2s linear; }

.screen { display: grid; padding: 2px 16px 14px; }
.answer { margin-top: 14px; }
.verdict { font-family: var(--display); font-weight: 900; font-size: 1.5rem; line-height: 1; text-transform: uppercase; margin-bottom: 10px; }
.verdict.win { color: var(--pink); }
.card { display: grid; grid-template-columns: 72px 1fr; gap: 12px; align-items: center; }
.card img { border-radius: 3px; transform: rotate(-2deg); filter: drop-shadow(2px 0 0 var(--edge)) drop-shadow(-2px 0 0 var(--edge)) drop-shadow(0 2px 0 var(--edge)) drop-shadow(0 -2px 0 var(--edge)); }
.card h3 { font-size: 1.125rem; font-weight: 800; line-height: 1.15; margin: 0 0 4px; }
.card p { color: var(--ink-2); font-size: .875rem; }

.deck { display: flex; align-items: center; gap: 18px; padding: 4px 6px; }
.deckinfo { display: grid; }
.deckhead { font-family: var(--display); font-weight: 900; font-size: 1.75rem; line-height: 1; text-transform: uppercase; letter-spacing: .02em; }
.deckinfo span { font-size: .875rem; color: var(--ink-2); margin-top: 4px; }
.controls { display: grid; grid-template-columns: 1fr auto; gap: 8px; }
.controls small { font-weight: 500; color: var(--ink-2); font-variant-numeric: tabular-nums; }
.listen { width: 100%; }

.results { display: grid; gap: 14px; }
.table-wrap { overflow-x: auto; }
.steps { width: 100%; border-collapse: collapse; font-size: .875rem; }
.steps th, .steps td { padding: 8px 6px; text-align: center; border-bottom: 1px solid var(--line); white-space: nowrap; }
.steps thead th { color: var(--ink-3); font-weight: 700; font-size: .75rem; }
.steps tbody th { text-align: left; font-weight: 600; max-width: 12ch; overflow: hidden; text-overflow: ellipsis; }
.steps .me th { color: var(--pink); }
.steps .hit { color: var(--ink); font-weight: 800; }
.steps .miss { color: var(--ink-3); }
.steps .pts { color: var(--pink); font-weight: 800; }
.legend { font-size: .8125rem; color: var(--ink-3); }
.answers { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
.answers small { color: var(--ink-3); }
</style>
