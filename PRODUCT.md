# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Fani rapera Szpaku. Grają mniej więcej po równo na telefonie (wchodzą z linku na IG, TikToku albo Discordzie) i na komputerze. Rytuał: szybka runda raz dziennie, wynik do porównania ze znajomymi. Kto chce więcej, gra w trybie nieskończonym albo nadrabia poprzednie dni.

## Product Purpose

Gra „zgadnij piosenkę” tylko z dyskografii Szpaku. Słuchasz fragmentu utworu, który się wydłuża: 0,2 s, 1 s, 2 s, 5 s, 10 s, 15 s. Masz sześć prób, a pominięcie liczy się jak pudło. Po grze widać tytuł, album (albo EP/singiel), rok i wszystkich artystów z numeru. Sukces to zgadnięcie w jak najmniejszej liczbie prób.

## Positioning

To nie jest ogólny „Heardle”. Pula to wyłącznie numery Szpaku (albumy, EP-ki, single z Deezera), a wyszukiwarka jest pogrupowana według jego albumów. Znajomość dyskografii, płyta po płycie, jest tu częścią gry.

## Operating Context

- Tryb dzienny: jedna piosenka na dzień (czas polski), wspólna dla wszystkich. Można cofać się do poprzednich dni. Archiwum zaczyna się w dniu publikacji gry i rośnie z każdym dniem.
- Tryb nieskończony: losowe piosenki bez limitu.
- Postęp rund dziennych i bitew trzyma serwer (Postgres na Dokploy); gość jest rozpoznawany po ciasteczku, zalogowany po koncie Discord.

## Capabilities and Constraints

- Nuxt 4. Audio to 30-sekundowe podglądy Deezera pobierane przez własny endpoint, bo linki Deezera wygasają.
- Lista utworów: `shared/songs.json`, generowana skryptem z Deezera. Zawiera numery Szpaku i jego gościnne zwrotki (grupa „Gościnnie”); każdy utwór ma Szpaku wśród wykonawców.
- Strony: `/` (strona główna), `/app` (gra), `/bitwa` i `/bitwa/<kod>` (bitwy), `/ranking`, `/u/<nick>` (publiczny profil).
- Konta tylko przez Discord. Nick bierzemy z Discorda; gracz może go zmienić na swoim profilu.
- Po skończonej rundzie (trafienie albo 6 pudeł/pominięć) gracz widzi, ilu graczy zgadło na którym etapie.
- Ranking: suma punktów. 1. próba = 6 pkt, 2. = 5 … 6. = 1, pudło = 0. Liczy się tylko runda dzienna zagrana w swoim dniu; archiwum i tryb bez końca nie dają punktów. Strona rankingu: podium top 3 i lista kolejnych 50.
- Profil: statystyki gracza, przede wszystkim na którym etapie (0,2 s … 15 s) najczęściej zgaduje.
- Odpowiedź dnia zna tylko serwer; klient wysyła strzały i dostaje ocenę, więc ranking nie zależy od uczciwości przeglądarki.
- Bitwa (`/bitwa`): pokój z kodem; gospodarz ustawia maks. graczy (2–20), liczbę piosenek (3–20), czas na rundę (15–90 s), albumy (okno z okładkami + kafelki Single i Gościnnie) i tempo: wspólne rundy albo każdy we własnym tempie. Punkty jak w rankingu, ale wyniki bitew NIE trafiają do rankingu. Zalogowany gra pod nickiem z konta, gość podaje nick.

## Brand Commitments

- Nazwa: Szpakudle.
- Projekt nieoficjalny, fanowski. Bez oficjalnego logo i bez zdjęć artysty. Okładki albumów z Deezera służą tylko do rozpoznania albumu: jako miniatury grup w wyszukiwarce, kafelki wyboru albumów w bitwie i na karcie odpowiedzi po grze.
- Logo: oryginalny, kanciasty różowy pająk (własny rysunek, nie kopia cudzej grafiki). Żadnych postaci z cudzych marek (np. Pokémon).
- Wiążące od użytkownika (redesign 27.11.2026): czarne tło; akcent różowy jak pająk z logo; drugi akcent fioletowy.
- Język interfejsu: polski.
- Ma mieć charakter. Nie może wyglądać poważnie, korporacyjnie ani jak panel administracyjny.

## Evidence on Hand

- `shared/songs.json`: 211 utworów (146 Szpaku + 65 gościnnych) z okładkami z Deezera.
- Brak statystyk graczy, opinii i materiałów prasowych. Nie wymyślamy ich.

## Product Principles

1. Fragment audio jest bohaterem: czas, jaki masz do dyspozycji, musi być czytelny na pierwszy rzut oka.
2. Jedna runda dziennie ma być szybka i satysfakcjonująca na telefonie.
3. Gramy dyskografią: albumy porządkują wyszukiwanie i odkrywanie.
4. Uczciwość fanowska: nie udajemy oficjalnego produktu.
