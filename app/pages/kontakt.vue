<script setup lang="ts">
useSeoMeta({ title: 'Kontakt · Szpakudle', description: 'Kontakt z twórcą Szpakudle: pytania, błędy, usunięcie konta, zgłoszenia praw autorskich.' })
const EMAIL = 'contact@makoto.com.pl'
</script>

<template>
  <article class="prose">
    <h1>Kontakt</h1>

    <p class="lead">Napisz na <a :href="`mailto:${EMAIL}`"><strong>{{ EMAIL }}</strong></a>. Odpowiadam zwykle w ciągu kilku dni.</p>

    <h2>W jakich sprawach</h2>
    <ul>
      <li><strong>Błąd w grze</strong>: co się stało, na jakim urządzeniu i przeglądarce, najlepiej ze zrzutem ekranu.</li>
      <li><strong>Brakujący albo zły utwór</strong>: tytuł i wykonawcy (np. feat Szpaku, którego nie ma na liście).</li>
      <li><strong>Usunięcie konta lub danych</strong>: konto usuniesz sam na swoim profilu; jeśli nie możesz się zalogować, napisz i podaj nick w grze.</li>
      <li><strong>Nick, który łamie regulamin</strong>: podaj nick i link do profilu.</li>
      <li><strong>Prawa autorskie</strong>: jeśli jesteś właścicielem praw do materiału użytego w serwisie i chcesz go usunąć, wskaż, o co chodzi; usunę go niezwłocznie.</li>
    </ul>

    <h2>Wsparcie</h2>
    <p>Szpakudle jest darmowe i bez reklam. Jeśli chcesz pomóc w utrzymaniu serwera, możesz <a href="https://ko-fi.com/makotopd" target="_blank" rel="noopener">postawić kawę na Ko-fi</a>.</p>

    <h2>Prowadzący</h2>
    <p>Patryk Dąbrowski, NIP 5562824200<br>ul. Młyńska 5/1, 88-100 Inowrocław<br>Twórca: <a href="https://makoto.com.pl" target="_blank" rel="noopener">Makoto</a></p>

    <p class="note">Szpakudle to nieoficjalny projekt fanowski. W sprawach samego artysty, koncertów czy wydawnictw kontaktuj się z jego oficjalnymi kanałami.</p>
  </article>
</template>

<style scoped>
.lead { margin-top: 20px; font-size: 1.125rem; }
.note { margin-top: 32px; font-size: .875rem; color: var(--ink-3); }
</style>
