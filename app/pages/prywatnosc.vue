<script setup lang="ts">
useSeoMeta({ title: 'Polityka prywatności · Szpakudle', description: 'Jakie dane zbiera Szpakudle, po co i jak długo je przechowuje.' })
const EMAIL = 'contact@makoto.com.pl'
</script>

<template>
  <article class="prose">
    <h1>Polityka prywatności</h1>
    <p class="updated">Obowiązuje od 27 listopada 2026 r.</p>

    <h2>1. Administrator</h2>
    <p>Administratorem danych osobowych jest <strong>Patryk Dąbrowski</strong>, NIP 5562824200, ul. Młyńska 5/1, 88-100 Inowrocław (twórca i prowadzący serwis Szpakudle). Kontakt we wszystkich sprawach dotyczących danych: <a :href="`mailto:${EMAIL}`">{{ EMAIL }}</a>.</p>

    <h2>2. Jakie dane zbieramy</h2>
    <ul>
      <li><strong>Gra bez konta:</strong> losowy identyfikator zapisany w ciasteczku <code>pid</code> oraz przebieg twoich rund (strzały, wynik, czas, użycie podpowiedzi). Identyfikator nie zawiera danych osobowych i nie pozwala ustalić, kim jesteś.</li>
      <li><strong>Konto (logowanie przez Discord):</strong> identyfikator konta Discord, nazwa użytkownika (jako startowy nick), adres awatara oraz data założenia konta w Szpakudle. Nie pobieramy adresu e-mail ani listy znajomych z Discorda.</li>
      <li><strong>Profil i ranking:</strong> twój nick, punkty i statystyki rund dziennych są publiczne pod adresem <code>/u/twój-nick</code> i w rankingu.</li>
      <li><strong>Bitwy:</strong> nick podany w pokoju i wyniki rund, widoczne dla uczestników pokoju.</li>
      <li><strong>Dane techniczne:</strong> serwer, jak każdy serwer WWW, może przez krótki czas przechowywać logi z adresem IP i informacją o przeglądarce, w celu zapewnienia bezpieczeństwa i usuwania błędów.</li>
    </ul>

    <h2>3. Po co i na jakiej podstawie</h2>
    <ul>
      <li>Prowadzenie gry, konta, rankingu, profili i bitew: <strong>wykonanie usługi</strong>, o którą prosisz (art. 6 ust. 1 lit. b RODO).</li>
      <li>Ochrona przed oszustwami i nadużyciami, statystyki gry (np. ilu graczy zgadło na danym etapie), bezpieczeństwo serwera: <strong>prawnie uzasadniony interes</strong> administratora (art. 6 ust. 1 lit. f RODO).</li>
    </ul>
    <p>Nie używamy twoich danych do reklam, profilowania marketingowego ani nie sprzedajemy ich nikomu.</p>

    <h2>4. Ciasteczka</h2>
    <p>Szpakudle używa wyłącznie ciasteczek <strong>niezbędnych do działania</strong> gry, dlatego nie prosimy o zgodę:</p>
    <ul>
      <li><code>pid</code>: losowy identyfikator gracza bez konta, żeby serwer pamiętał twoje rundy; ważny do ok. 400 dni.</li>
      <li><code>nuxt-auth-session</code>: zaszyfrowana sesja logowania; wygasa po zamknięciu przeglądarki albo po wylogowaniu.</li>
    </ul>
    <p>Nie ma ciasteczek analitycznych ani reklamowych. Fonty są serwowane z naszego serwera.</p>

    <h2>5. Usługi zewnętrzne</h2>
    <ul>
      <li><strong>Discord</strong>: logowanie odbywa się na stronie Discorda; obowiązuje tam polityka prywatności Discorda. Awatary wyświetlamy z serwerów Discorda.</li>
      <li><strong>Deezer</strong>: okładki albumów ładują się bezpośrednio z serwerów Deezera, więc twoja przeglądarka łączy się z nimi (przekazując m.in. adres IP). Fragmenty audio pobiera nasz serwer, a nie twoja przeglądarka.</li>
      <li><strong>Ko-fi</strong>: link do wsparcia prowadzi na zewnętrzną stronę z własną polityką prywatności.</li>
      <li><strong>Hosting</strong>: dane są przechowywane na serwerze, na którym działa gra (baza PostgreSQL).</li>
    </ul>

    <h2>6. Jak długo przechowujemy dane</h2>
    <ul>
      <li>Dane konta, nick i wyniki: do usunięcia konta albo zakończenia działania serwisu. Po usunięciu konta twoje rundy zostają wyłącznie w zanonimizowanych statystykach (bez nicku i identyfikatora Discord) i znikają z rankingu.</li>
      <li>Rundy gracza bez konta: przez czas działania serwisu, powiązane wyłącznie z losowym identyfikatorem. Gdy zalogujesz się na tym samym urządzeniu, twoje wcześniejsze rundy przechodzą na konto.</li>
      <li>Bitwy: przez czas działania serwisu; zawierają tylko nicki i wyniki.</li>
    </ul>

    <h2>7. Twoje prawa</h2>
    <p>Masz prawo do dostępu do swoich danych, ich sprostowania (nick zmienisz sam na profilu), usunięcia, ograniczenia przetwarzania, przeniesienia oraz sprzeciwu wobec przetwarzania opartego na uzasadnionym interesie. W sprawie tych praw napisz na <a :href="`mailto:${EMAIL}`">{{ EMAIL }}</a>.</p>
    <p><strong>Usunięcie konta</strong> zrobisz sam na swoim profilu (po zalogowaniu): z 14-dniowym czasem na rozmyślenie, w którym możesz je anulować, albo natychmiast. Możesz też poprosić o to mailowo.</p>
    <p>Przysługuje ci też skarga do Prezesa Urzędu Ochrony Danych Osobowych (ul. Stawki 2, 00-193 Warszawa).</p>

    <h2>8. Dzieci</h2>
    <p>Logowanie wymaga konta Discord, a więc spełnienia wymagań wiekowych Discorda. Grać bez konta może każdy.</p>

    <h2>9. Zmiany</h2>
    <p>Gdy zmieni się sposób przetwarzania danych, zaktualizujemy tę stronę i datę obowiązywania u góry.</p>
  </article>
</template>
