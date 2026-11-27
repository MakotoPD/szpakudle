<script setup lang="ts">
useSeoMeta({ title: 'Regulamin · Szpakudle', description: 'Zasady korzystania z gry Szpakudle.' })
const EMAIL = 'contact@makoto.com.pl'
</script>

<template>
  <article class="prose">
    <h1>Regulamin</h1>
    <p class="updated">Obowiązuje od 27 listopada 2026 r.</p>

    <h2>1. Czym jest Szpakudle</h2>
    <p>Szpakudle to darmowa gra przeglądarkowa polegająca na rozpoznawaniu utworów rapera Szpaku po krótkich fragmentach. To <strong>nieoficjalny projekt fanowski</strong>, niezwiązany z artystą, jego wydawcą, serwisem Deezer ani Discordem. Serwis prowadzi Patryk Dąbrowski (NIP 5562824200, ul. Młyńska 5/1, 88-100 Inowrocław), kontakt: <a :href="`mailto:${EMAIL}`">{{ EMAIL }}</a>.</p>

    <h2>2. Korzystanie z gry</h2>
    <ul>
      <li>Grać można bez konta. Konto (logowanie przez Discord) jest potrzebne tylko do rankingu i publicznego profilu.</li>
      <li>Korzystanie z gry jest bezpłatne. Wsparcie przez Ko-fi jest dobrowolne i nie daje żadnych przewag w grze.</li>
      <li>Do gry potrzebna jest aktualna przeglądarka z włączonymi ciasteczkami technicznymi (opisane w <NuxtLink to="/prywatnosc">polityce prywatności</NuxtLink>).</li>
    </ul>

    <h2>3. Ranking, punkty i bitwy</h2>
    <ul>
      <li>Do rankingu liczą się tylko rundy dzienne zagrane w swoim dniu przez zalogowanego gracza. Archiwum, tryb bez końca i bitwy nie dają punktów rankingowych.</li>
      <li>Punkty: trafienie w 1. próbie to 6 pkt, w 2. to 5 pkt i tak dalej do 1 pkt w 6. próbie; pudło to 0 pkt. Podpowiedź (płyta) odejmuje 1 pkt w danej rundzie.</li>
      <li>Bitwy to pokoje tworzone przez graczy. Ich wyniki są widoczne tylko dla uczestników i osób z linkiem do pokoju.</li>
    </ul>

    <h2>4. Zasady fair play</h2>
    <p>Zabronione jest w szczególności:</p>
    <ul>
      <li>obchodzenie zasad gry lub ingerowanie w jej działanie (np. automatyzacja zgadywania, podrabianie zapytań do serwera, wykorzystywanie błędów),</li>
      <li>tworzenie wielu kont w celu zawyżania wyników,</li>
      <li>używanie nicków obraźliwych, wulgarnych, nawołujących do nienawiści lub podszywających się pod inne osoby,</li>
      <li>przeciążanie serwisu lub próby uzyskania dostępu do danych innych graczy.</li>
    </ul>
    <p>W razie naruszeń prowadzący może usunąć wyniki z rankingu, zmienić nick, a w poważnych przypadkach usunąć konto.</p>

    <h2>5. Treści i prawa autorskie</h2>
    <p>Fragmenty utworów to 30-sekundowe podglądy udostępniane przez Deezer; okładki pochodzą z tego samego źródła. Prawa do utworów, okładek i znaków należą do ich właścicieli. Logo i oprawa graficzna Szpakudle są własnym dziełem twórcy serwisu. Jeśli jesteś właścicielem praw i chcesz usunięcia jakiegoś materiału, <NuxtLink to="/kontakt">napisz</NuxtLink>.</p>

    <h2>6. Odpowiedzialność</h2>
    <p>Gra jest udostępniana w obecnej postaci, bez gwarancji ciągłości działania. Prowadzący może zmieniać zasady gry, listę utworów i funkcje, a także czasowo wyłączyć serwis. Nie odpowiada za przerwy wynikające z działania usług zewnętrznych (np. Deezer, Discord).</p>

    <h2>7. Konto i dane</h2>
    <p>Zasady przetwarzania danych opisuje <NuxtLink to="/prywatnosc">polityka prywatności</NuxtLink>. Konto można w każdej chwili usunąć na swoim profilu: z 14-dniowym czasem na rozmyślenie (z możliwością anulowania) albo natychmiast. Można też napisać na <a :href="`mailto:${EMAIL}`">{{ EMAIL }}</a>.</p>

    <h2>8. Zmiany regulaminu</h2>
    <p>Regulamin może się zmieniać wraz z rozwojem gry. Aktualna wersja jest zawsze na tej stronie, z datą obowiązywania u góry.</p>
  </article>
</template>
