<script setup lang="ts">
type Profile = { nick: string, avatar: string | null, since: string, counts: number[], place: number | null, points: number, deleteAt?: string | null }

const route = useRoute()
const { user, loggedIn, clear, fetch: refreshSession } = useUserSession()
const { data: p, error } = await useFetch<Profile>(() => `/api/users/${encodeURIComponent(String(route.params.nick))}`)

const STEPS = [0.2, 1, 2, 5, 10, 15]
const DELETE_DAYS = 14
const games = computed(() => p.value?.counts.reduce((a, b) => a + b, 0) ?? 0)
const wins = computed(() => games.value - (p.value?.counts[0] ?? 0))
// Najczęstszy etap trafienia (bez pudeł).
const best = computed(() => {
  const c = p.value?.counts ?? []
  let step = 0
  for (let i = 1; i <= 6; i++) if ((c[i] ?? 0) > (c[step] ?? 0) || (step === 0 && (c[i] ?? 0) > 0)) step = i
  return wins.value ? step : null
})
const own = computed(() => loggedIn.value && user.value?.nick.toLowerCase() === p.value?.nick.toLowerCase())
const since = computed(() => p.value && new Date(p.value.since).toLocaleDateString('pl', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }))

useSeoMeta({ title: () => p.value ? `${p.value.nick} · Szpakudle` : 'Gracz · Szpakudle' })

const editing = ref(false)
const nick = ref('')
const nickError = ref('')
async function saveNick() {
  nickError.value = ''
  try {
    const r = await $fetch<{ nick: string }>('/api/me', { method: 'PATCH', body: { nick: nick.value } })
    await refreshSession()
    editing.value = false
    await navigateTo(`/u/${r.nick}`, { replace: true })
  } catch (e: any) {
    nickError.value = e?.data?.statusMessage ?? 'Nie udało się zmienić nicku.'
  }
}
async function logout() {
  await clear()
  await navigateTo('/')
}

// Usuwanie konta: za 14 dni (można anulować) albo od razu. Potwierdzenie wpisaniem nicku.
const delDialog = ref<HTMLDialogElement>()
const confirmNick = ref('')
const delError = ref('')
const delBusy = ref(false)
const deleteDate = computed(() => p.value?.deleteAt
  && new Date(p.value.deleteAt).toLocaleDateString('pl', { day: 'numeric', month: 'long', year: 'numeric' }))
function openDelete() {
  confirmNick.value = ''
  delError.value = ''
  delDialog.value?.showModal()
}
async function removeAccount(mode: 'later' | 'now') {
  delError.value = ''
  delBusy.value = true
  try {
    const r = await $fetch<{ deleteAt?: string, deleted?: boolean }>('/api/me/delete', { method: 'POST', body: { mode, confirm: confirmNick.value } })
    if (r.deleted) {
      await refreshSession()
      return navigateTo('/?konto=usuniete')
    }
    p.value!.deleteAt = r.deleteAt
    delDialog.value?.close()
  } catch (e: any) {
    delError.value = e?.data?.statusMessage ?? 'Nie udało się usunąć konta.'
  } finally {
    delBusy.value = false
  }
}
async function cancelDelete() {
  await $fetch('/api/me/delete-cancel', { method: 'POST' })
  p.value!.deleteAt = null
}
</script>

<template>
  <div class="page">
    <section v-if="error" class="board">
      <div class="missing">
        <SpiderLogo class="mark" mood="lose" />
        <h1>Nie ma takiego gracza</h1>
        <p>Sprawdź nick albo zajrzyj do rankingu.</p>
        <NuxtLink to="/ranking" class="btn">Ranking</NuxtLink>
      </div>
    </section>

    <template v-else-if="p">
      <section class="board who">
        <PlayerAvatar :src="p.avatar" :nick="p.nick" :size="84" />
        <div class="id">
          <h1>{{ p.nick }}</h1>
          <p>Gra od {{ since }}</p>
        </div>
        <dl class="facts">
          <div><dt>Miejsce</dt><dd class="num">{{ p.place ? `${p.place}.` : '–' }}</dd></div>
          <div><dt>Punkty</dt><dd class="num accent">{{ p.points }}</dd></div>
          <div><dt>Trafienia</dt><dd class="num">{{ wins }}/{{ games }}</dd></div>
        </dl>
      </section>

      <section class="board">
        <div class="dist">
          <h2>Na którym etapie zgaduje</h2>
          <p v-if="best" class="lead">Najczęściej trafia po <strong>{{ fmtSec(STEPS[best - 1]!) }}</strong>.</p>
          <StepChart v-if="games" :counts="p.counts" :highlight="best" who="Najczęściej" caption="Rundy dzienne zagrane w swoim dniu" />
          <p v-else class="none">Jeszcze żadnej rundy dziennej. Statystyki pojawią się po pierwszej.</p>
        </div>
      </section>

      <section v-if="own" class="board mine">
        <h2>Twoje konto</h2>
        <form v-if="editing" class="nickform" @submit.prevent="saveNick">
          <label for="nick">Nowy nick</label>
          <div class="row">
            <input id="nick" v-model="nick" maxlength="20" autocomplete="off" required pattern="[\w.\-]{3,20}">
            <button class="btn" type="submit">Zapisz</button>
            <button class="btn ghost" type="button" @click="editing = false">Anuluj</button>
          </div>
          <p class="hint" :class="{ err: nickError }">{{ nickError || '3–20 znaków: litery, cyfry, _ . -' }}</p>
        </form>
        <div v-else class="row">
          <button class="btn ghost" @click="nick = p.nick; editing = true">Zmień nick</button>
          <button class="btn ghost" @click="logout">Wyloguj</button>
        </div>

        <div v-if="p.deleteAt" class="pending" role="status">
          <p>Konto zostanie usunięte <strong>{{ deleteDate }}</strong>. Do tego czasu możesz to anulować.</p>
          <div class="row">
            <button class="btn" @click="cancelDelete">Anuluj usunięcie</button>
            <button class="btn ghost danger" @click="openDelete">Usuń natychmiast</button>
          </div>
        </div>
        <button v-else class="linkish" @click="openDelete">Usuń konto</button>

        <dialog ref="delDialog" class="confirm" aria-labelledby="del-title">
          <form method="dialog" class="confirmbody" @submit.prevent>
            <h2 id="del-title">Usunąć konto?</h2>
            <p>Usuniemy twoje konto, nick, profil i miejsce w rankingu. Wyniki rund zostaną w statystykach dnia tylko w formie zanonimizowanej, bez powiązania z tobą.</p>
            <ul>
              <li><strong>Za {{ DELETE_DAYS }} dni</strong>: masz czas na rozmyślenie i możesz anulować na tej stronie.</li>
              <li><strong>Natychmiast</strong>: konto znika od razu i tego nie da się cofnąć.</li>
            </ul>
            <label for="confirm-nick">Wpisz swój nick <b>{{ p.nick }}</b>, żeby potwierdzić</label>
            <input id="confirm-nick" v-model="confirmNick" autocomplete="off" spellcheck="false">
            <p v-if="delError" class="hint err" role="alert">{{ delError }}</p>
            <div class="row">
              <button v-if="!p.deleteAt" class="btn" type="button" :disabled="delBusy || !confirmNick" @click="removeAccount('later')">Usuń za {{ DELETE_DAYS }} dni</button>
              <button class="btn ghost danger" type="button" :disabled="delBusy || !confirmNick" @click="removeAccount('now')">Usuń natychmiast</button>
              <button class="btn ghost" type="button" @click="delDialog?.close()">Nie usuwaj</button>
            </div>
          </form>
        </dialog>
      </section>
    </template>
  </div>
</template>

<style scoped>
.page { width: min(100% - 24px, 640px); margin: 8px auto 48px; display: grid; gap: 16px; }
.who { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 14px 16px; padding: 20px; }
.who :deep(.avatar) { box-shadow: 0 0 0 3px var(--pink); }
.id h1 { font-family: var(--display); font-size: clamp(2rem, 8vw, 2.75rem); font-weight: 900; text-transform: uppercase; letter-spacing: .02em; line-height: .95; overflow-wrap: anywhere; }
.id p { color: var(--ink-2); font-size: .875rem; margin-top: 4px; }
.facts { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(3, 1fr); margin: 0; padding: 14px 0 2px; border-top: 1px solid var(--line); text-align: center; }
.facts div + div { border-left: 1px solid var(--line); }
dt { font-size: .75rem; font-weight: 600; color: var(--ink-3); }
dd { margin: 2px 0 0; font-family: var(--display); font-size: 1.75rem; font-weight: 900; line-height: 1.1; }
.accent { color: var(--pink); }

.dist { padding: 4px; display: grid; gap: 10px; }
.dist h2, .mine h2 { font-family: var(--display); font-size: 1.5rem; font-weight: 900; text-transform: uppercase; letter-spacing: .02em; line-height: 1; }
.lead { color: var(--ink-2); }
.lead strong { color: var(--pink); }
.none { color: var(--ink-2); }

.mine { padding: 18px; display: grid; gap: 12px; }
.linkish { justify-self: start; border: 0; background: none; padding: 4px 0; color: var(--ink-3); font-weight: 700; font-size: .875rem; text-decoration: underline; text-underline-offset: 3px; }
.linkish:hover { color: var(--pink); }
.pending { display: grid; gap: 10px; padding: 12px 14px; border-radius: 6px; background: rgb(255 26 140 / .12); }
.pending p { color: var(--ink); }
.danger { color: var(--pink); box-shadow: inset 0 0 0 1.5px var(--pink); }
.confirm { width: min(100% - 24px, 520px); padding: 0; border: 1px solid var(--line); border-radius: 10px; background: var(--board); color: var(--ink); }
.confirm::backdrop { background: rgb(0 0 0 / .72); }
.confirmbody { display: grid; gap: 12px; padding: 20px; }
.confirmbody h2 { font-family: var(--display); font-weight: 900; font-size: 1.75rem; text-transform: uppercase; line-height: 1; }
.confirmbody p, .confirmbody li { color: var(--ink-2); font-size: .9375rem; }
.confirmbody ul { margin: 0; padding-left: 1.2em; display: grid; gap: 4px; }
.confirmbody strong { color: var(--ink); }
.confirmbody label { font-size: .875rem; font-weight: 700; color: var(--ink-2); }
.confirmbody label b { color: var(--ink); }
.confirmbody input { height: 48px; padding: 0 14px; border-radius: 8px; border: 1.5px solid var(--ink); background: var(--ground); color: var(--ink); font: inherit; }
.row { display: flex; flex-wrap: wrap; gap: 8px; }
.nickform { display: grid; gap: 6px; }
.nickform label { font-size: .8125rem; font-weight: 600; color: var(--ink-2); }
.nickform input {
  flex: 1 1 180px; height: 48px; padding: 0 14px; border-radius: 8px; border: 1.5px solid var(--ink);
  background: var(--ground); color: var(--ink); font: inherit;
}
.hint { font-size: .8125rem; color: var(--ink-3); }
.hint.err { color: var(--pink); }

.missing { display: grid; justify-items: center; text-align: center; gap: 10px; padding: 40px 20px; }
.missing .mark { width: 84px; height: 84px; transform: rotate(-8deg); }
.missing h1 { font-family: var(--display); font-size: 1.75rem; font-weight: 900; text-transform: uppercase; line-height: 1; }
.missing p { color: var(--ink-2); }
</style>
