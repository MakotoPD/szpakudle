---
name: Szpakudle
description: Nieoficjalna gra fanowska. Zgadnij numer Szpaku z fragmentu 0,2–15 s, na czarnej skrzynce oklejonej vlepkami.
colors:
  ground: "#0b0b0c"
  board: "#121214"
  row: "#1a1a1d"
  track: "#26262b"
  line: "#2a2a2f"
  ink: "#f4f1f6"
  ink-2: "#c9c3d1"
  ink-3: "#9a93a3"
  edge: "#f4f1f6"
  pink: "#ff1a8c"
  pink-hover: "#ff4ba3"
  pink-press: "#e0007a"
  tape-pink: "#c8136f"
  violet: "#8b3dff"
  lilac: "#b89cff"
  grey: "#a9a3b1"
typography:
  display:
    fontFamily: "Big Shoulders Display, Impact, sans-serif"
    fontSize: "clamp(3.25rem, 13vw, 6.5rem)"
    fontWeight: 900
    lineHeight: 0.9
    letterSpacing: "0.02em"
  headline:
    fontFamily: "Big Shoulders Display, Impact, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "0.02em"
  title:
    fontFamily: "Big Shoulders Display, Impact, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "0.04em"
  stamp:
    fontFamily: "Big Shoulders Display, Impact, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 900
    lineHeight: 1.2
    letterSpacing: "0.04em"
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.4
  body-sm:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.3
rounded:
  stamp: "3px"
  sm: "4px"
  md: "8px"
  board: "10px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "14px"
  lg: "18px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.pink}"
    textColor: "{colors.ground}"
    rounded: "{rounded.md}"
    padding: "0 18px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.pink-hover}"
  button-primary-active:
    backgroundColor: "{colors.pink-press}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 18px"
    height: "48px"
  play-sticker:
    backgroundColor: "{colors.pink}"
    textColor: "{colors.ground}"
    rounded: "{rounded.full}"
    size: "84px"
  board:
    backgroundColor: "{colors.board}"
    rounded: "{rounded.board}"
    padding: "14px"
  stamp-hit:
    backgroundColor: "{colors.pink}"
    textColor: "{colors.ground}"
    typography: "{typography.stamp}"
    rounded: "{rounded.stamp}"
    padding: "3px 8px 1px"
  stamp-album:
    backgroundColor: "{colors.violet}"
    textColor: "{colors.ink}"
    typography: "{typography.stamp}"
    rounded: "{rounded.stamp}"
  stamp-miss:
    backgroundColor: "{colors.grey}"
    textColor: "{colors.ground}"
    typography: "{typography.stamp}"
    rounded: "{rounded.stamp}"
  stamp-skip:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink-2}"
    typography: "{typography.stamp}"
    rounded: "{rounded.stamp}"
  code-sticker:
    backgroundColor: "{colors.violet}"
    textColor: "{colors.ink}"
    typography: "{typography.headline}"
    padding: "6px 14px 3px"
  input-search:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "48px"
  ranking-row:
    backgroundColor: "{colors.row}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "46px"
---

# Design System: Szpakudle

## Overview

**Creative North Star: "Vlepki"**

Gra to czarna skrzynka na osiedlu oklejona vlepkami. Wszystko, co ma znaczenie (logo, wordmark, kod dnia, akcja Play, aktywny tryb, wynik każdej próby, podium), jest wycinaną winylową naklejką: płaski kolor, biały obrys 2 px, miękki cień pod spodem i lekki obrót. Wszystko, co jest tylko interfejsem (wiersze prób, wykres, wyszukiwarka, linki), leży płasko na matowych tablicach i nie udaje naklejki.

Tło to matowa czarna farba z ziarnem w dwóch skalach i ledwie widocznym różowym pyłem, nie płaska czerń. Na nim leżą prostokątne tablice z 1-pikselową linią; na tablicach naklejamy wyniki. Gęstość jest wysoka jak w konsoli: jedna kolumna około 452 px w grze, dwie tablice obok siebie na stronie głównej. System odrzuca domyślny „ciemny Heardle”: płaską czerń, zaokrąglone karty z jednym akcentem i ikony-glify.

Kolorystykę przypina marka: czarne tło, różowy kanciasty pająk (własny rysunek SVG) i akcenty róż + fiolet. Pająk ma na odwłoku znak stanu rundy narysowany ścieżką SVG: ▶ w trakcie, ✓ po trafieniu, ✕ po przegranej.

**Key Characteristics:**
- Matowa, ziarnista czerń jako ziemia; tablice jako jedyna warstwa pod treścią.
- Naklejka = biały obrys 2 px + cień + obrót od -3° do 2,5°. Obrót mają tylko naklejki.
- Róż to akcja i trafienie, fiolet to kod dnia i trafiony album, lila to trzecie miejsce, szarość to pudło.
- Big Shoulders Display 900 wersalikami na naklejkach i nagłówkach, Archivo we wszystkim, co się czyta.
- Oś czasu to paski matowej różowej taśmy z krzywo uciętymi końcami.
- Ruch-podpis: wynik próby spada na tablicę z obrotem i osiada („slap”).

## Colors

Czerń z chłodnym fioletowym podtonem, nad którą stoją cztery nasycone kolory naklejek; reszta to stopnie jasnego atramentu.

### Primary
- **Vlepka Róż** (pink): jedyny kolor akcji. Przycisk główny, okrągła naklejka Play, aktywny tryb, wordmark, pieczątka TRAFIONE, seria na wykresie, punkty w rankingu, podkreślenie aktywnego linku w nawigacji, focus ring, zaznaczenie tekstu i karetka. Hover jaśniejszy (pink-hover), wciśnięcie głębsze (pink-press).
- **Matowa Taśma** (tape-pink): wypełnienie już odsłoniętych odcinków osi czasu. Przyciemniony róż, żeby jasny róż odtwarzania (pink) był na nim widoczny.

### Secondary
- **Fiolet Kodu** (violet): naklejka kodu dnia SZPK-###, pieczątka DOBRY ALBUM, nagłówek-naklejka rankingu, drugie miejsce na podium. Na fiolecie tekst jest jasny (ink), nie czarny.

### Tertiary
- **Lila** (lilac): trzecie miejsce na podium, wariant kodu w trybie Bez końca, trzeci krok zasad. Tekst czarny (ground).

### Neutral
- **Matowa Czerń** (ground): ziemia pod ziarnem, tekst na różowych i liliowych naklejkach, tło pól tekstowych, pieczątka POMINIĘTO.
- **Tablica** (board): powierzchnia paneli, na których leży gra i jej treść; także lista wyników wyszukiwania.
- **Wiersz** (row): wiersze rankingu, nagłówki grup wyników wyszukiwania, hover opcji.
- **Pusta Taśma** (track): nieodsłonięte odcinki osi, tło słupków wykresu, tło awatara.
- **Linia** (line): 1-pikselowe obramowanie tablic, separatory wierszy prób i sekcji, obrys okrągłych strzałek dnia.
- **Atrament** (ink): tekst główny i obrys przycisku ghost oraz pól.
- **Atrament 2** (ink-2): tekst drugorzędny, opisy, nieaktywne linki i tryby.
- **Atrament 3** (ink-3): podpowiedzi, etykiety sekund, placeholdery, stopka, przerywany obrys nieaktywnego trybu.
- **Biały Obrys** (edge): wycinana krawędź każdej naklejki, obrys bieżącego kroku taśmy i wyróżnionego wiersza wykresu.
- **Szarość Pudła** (grey): pieczątka PUDŁO i wiersz „Pudło” na wykresie.

### Named Rules
**The Kolor Mówi Wynik Rule.** Kolory naklejek są przypisane do znaczeń i nie zmieniają ról: róż = trafione i akcja, fiolet = dobry album i kod dnia, szarość = pudło, czarna z obrysem = pominięto. Nowy ekran nie przemalowuje wyniku na inny kolor.

**The Jeden Róż Akcji Rule.** Na ekranie jest jedna różowa akcja główna (Play albo przycisk główny). Druga akcja jest ghostem z obrysem.

## Typography

**Display Font:** Big Shoulders Display 800/900 (z Impact, sans-serif)
**Body Font:** Archivo 400–800 (z system-ui, sans-serif)

**Character:** Wąski, ciężki, plakatowy grotesk wersalikami brzmi jak nadruk na naklejce; Archivo jest neutralne i czytelne w gęstym interfejsie. Oba ładuje @nuxt/fonts.

### Hierarchy
- **Display** (900, clamp(3.25rem, 13vw, 6.5rem), 0.9): wyłącznie wordmark-naklejka SZPAKUDLE w hero strony głównej. Tytuły stron (ranking, profil) to ta sama rola w mniejszej skali clamp(2–2.5rem, 8–9vw, 2.75–3.75rem).
- **Headline** (900, 1.75rem, 1): kod dnia, werdykt po rundzie, nagłówek obok Play („POSŁUCHAJ 0,2 S”), nagłówki pustych stanów i sekcji. Większe warianty obok dużego Play: 2.5–3rem.
- **Title** (900, 1.25rem, letter-spacing 0.03–0.04em): przełącznik trybu i etykiety tablic na stronie głównej.
- **Stamp** (900, 0.9375rem, 0.04em, wersaliki): pieczątki wyników prób.
- **Body** (Archivo 400, 1rem, 1.4): tekst interfejsu, pole wyszukiwania, opisy. Akapity do 60–62ch.
- **Body-sm** (Archivo 400, 0.875rem): metadane karty odpowiedzi, opisy pod nagłówkami.
- **Label** (Archivo 600, 0.75–0.8125rem): etykiety sekund na taśmie, wiersze wykresu, podpisy pól, stopka. Liczby zawsze tabelaryczne.

### Named Rules
**The Wersaliki Tylko Na Naklejce Rule.** Big Shoulders pojawia się wersalikami na naklejkach, nagłówkach i liczbach-trofeach; tekst do czytania (tytuły utworów, opisy, linki) jest w Archivo zwykłą wielkością liter.

**The Liczby Stoją Równo Rule.** Każda liczba w interfejsie (sekundy, punkty, liczniki) ma `font-variant-numeric: tabular-nums`.

## Layout

Jedna kolumna gry o szerokości min(100% - 24px, 452px), wyśrodkowana na czerni; na telefonie wypełnia ekran (100dvh minus nawigacja), wiersze prób rozciągają się w wolne miejsce (minimum 44 px), a sterowanie zostaje nad zgięciem. Strona główna: kontener do 1120 px z dwiema tablicami po maks. 520 px i odstępem 40 px; poniżej 900 px jedna kolumna. Ranking 760 px, profil 640 px. Nawigacja ma 68 px (60 px na telefonie) i kontener do 1180 px.

Rytm odstępów jest ciasny: 4 px między odcinkami taśmy i wierszami listy, 8 px w grupach przycisków, 14 px w siatce gry i wewnątrz tablicy, 18 px między dużymi elementami, 24–32 px między sekcjami strony głównej. Margines boczny to zawsze 12 px (100% - 24px). Punkt zmiany telefonu to 480 px, siatki gry 600 px, strony głównej 900 px.

## Elevation & Depth

Głębia to fizyka naklejki, nie warstwy materiału. Tablice są płaskie (tylko linia 1 px, bez cienia). Naklejka odstaje od powierzchni dzięki białej krawędzi i miękkiemu cieniowi rzuconemu w dół; obrót dopowiada, że ktoś ją przykleił ręką. Jedyny inny cień to rozwijana lista wyników wyszukiwania.

### Shadow Vocabulary
- **Wycinany obrys** (`filter: drop-shadow(2px 0 0 #f4f1f6) drop-shadow(-2px 0 0 #f4f1f6) drop-shadow(0 2px 0 #f4f1f6) drop-shadow(0 -2px 0 #f4f1f6) drop-shadow(0 6px 8px rgb(0 0 0 / .7))`): każda naklejka. Play ma obrys 2,5 px i cień 0 8px 10px.
- **Lista nad polem** (`box-shadow: 0 18px 40px -8px rgb(8 2 20 / .8)`): wyniki wyszukiwania otwierane nad polem.

### Named Rules
**The Obrót Tylko Dla Naklejek Rule.** Obrót (-3° do 2,5°, pająk -8°) dostaje tylko element z białym obrysem albo naklejka-blok (wordmark, kod, pedestały, kroki zasad, okładka). Tablice, wiersze, pola i przyciski interfejsu stoją prosto.

**The Płaska Tablica Rule.** Tablica nie ma cienia ani gradientu; jej granicą jest linia 1 px. Głębię niosą tylko naklejki.

## Shapes

Naklejki są ostrymi prostokątami (0–3 px) albo kołami (Play, kroki zasad, awatary), nigdy zaokrąglonymi kafelkami. Interfejs ma łagodne narożniki: 4 px wiersze i pedestały, 8 px przyciski i pola, 10 px tablice. Taśma osi czasu ma krzywo ucięte końce (clip-path w pseudo-elemencie, żeby nie ucinać etykiet sekund); parzyste i nieparzyste odcinki są ucięte inaczej. Nieaktywny tryb ma przerywany obrys 1,5 px, jak miejsce po odklejonej naklejce.

## Components

### Buttons
Twarde, płaskie, czytelne; jedyna akcja na ekranie jest różowa.
- **Shape:** narożnik 8 px, wysokość 48 px (40 px w nawigacji).
- **Primary:** róż z czarnym tekstem Archivo 800, letter-spacing 0.02em, padding 0 18px.
- **Hover / Active:** jaśniejszy róż / głębszy róż; bez ruchu.
- **Ghost:** przezroczysty z wewnętrznym obrysem 1,5 px w kolorze atramentu; hover dodaje 8% białej mgły. Pomiń, Zaloguj, akcje drugorzędne.
- **Focus:** obrys 2 px różu z odstępem 3 px, globalnie.
- **Disabled:** 50% krycia.

### Play (naklejka sygnaturowa)
Okrągła różowa naklejka 84 px (92–112 px na stronie głównej) z czarnym trójkątem SVG i białą krawędzią 2,5 px. Hover obraca ją o -4° i powiększa do 1.03, wciśnięcie zmniejsza do 0.95 (0,2 s, ease out-expo). Wyłączona traci kolor. Obok stoi nagłówek Headline i linijka body-sm.

### Pieczątki wyników
Naklejki Stamp z obrotem z ustalonej sekwencji (-3°, 2,5°, -1,5°, 3°, -2°, 1,5°), wklejane na prawym końcu wiersza próby animacją slap (0,45 s, z 1.5× i -14° do 1× i własnego kąta). TRAFIONE róż, DOBRY ALBUM fiolet z jasnym tekstem, PUDŁO szarość, POMINIĘTO czarna z białą krawędzią.

### Oś taśmy
Sześć odcinków proporcjonalnych do czasu (0,2–15 s), wysokość 16 px, odstęp 4 px. Nieodsłonięty odcinek to pusta taśma, odsłonięty to matowa różowa taśma z ciętymi końcami, bieżący dostaje biały obrys 2 px z odstępem 2 px. Odtwarzanie wypełnia odcinek jasnym różem z białą krawędzią czołową. Etykiety sekund naprzemiennie nad i pod taśmą, z kreską 6 px.

### Cards / Containers
- **Tablica:** tło board, linia 1 px, narożnik 10 px, padding 14 px (16 px na stronie głównej), bez cienia.
- **Karta odpowiedzi:** okładka 88 px jako naklejka obrócona o -2°, obok tytuł Archivo 800 1.25rem i metadane; wjeżdża animacją rise (0,5 s, 12 px w górę).

### Inputs / Fields
- **Style:** tło ground, obrys 1,5 px atramentu, narożnik 8 px, wysokość 48 px, placeholder ink-3, różowa karetka.
- **Focus:** obrys 2 px różu z odstępem 2 px.
- **Wyniki:** lista nad polem na tablicy z tym samym obrysem; nagłówki grup to wiersz z miniaturą albumu, opcja w hover/wyborze zmienia tło na row i tekst na róż.
- **Error:** podpowiedź pod polem w różu.

### Navigation
Po lewej naklejka-pająk (48 px, obrót -8°) i wordmark-naklejka (róż, Big Shoulders 900 1.5rem, obrót -2,5°). Po prawej linki Archivo 700 0.9375rem w ink-2; aktywny ma kolor atramentu i różowe podkreślenie 2 px przy dolnej krawędzi; na końcu ghost Zaloguj 40 px. Na telefonie pająk 38 px, wordmark 1.125rem, dłuższe etykiety znikają.

### Przełącznik trybu i kod dnia
Aktywny tryb to różowa naklejka (Title, obrót -2°); nieaktywny to sam napis w ink-2 z przerywanym obrysem 1,5 px. Pod nim fioletowa naklejka kodu SZPK-### (Headline, obrót 1,5°) między dwiema okrągłymi strzałkami 44 px z obrysem w kolorze linii.

### Wykres innych graczy
Tabela z jedną różową serią słupków 14 px na pustej taśmie i szarym wierszem „Pudło”. Wiersz gracza: biały obrys wokół słupka, pogrubiona etykieta i kropka 6 px w kolorze serii.

### Podium
Trzy pedestały-naklejki z numerem Big Shoulders 900: 1. róż (110 px, -1,5°), 2. fiolet z jasnym numerem (78 px, 2°), 3. lila (56 px, -2,5°). Zwycięzca ma różowy pierścień 3 px wokół awatara, punkty w różu. Wariant kompaktowy (64/48/38 px) na stronie głównej. Podium występuje na stronie głównej i w rankingu, nie w grze.

## Do's and Don'ts

### Do:
- **Do** kłaść treść na tablicach (board, linia 1 px, 10 px) na ziarnistej czerni, nigdy na gołej płaskiej czerni.
- **Do** robić każdą naklejkę z białym obrysem 2 px, cieniem 0 6px 8px rgb(0 0 0 / .7) i obrotem w zakresie -3° do 2,5°.
- **Do** trzymać stałe kolory wyników: TRAFIONE róż, DOBRY ALBUM fiolet, PUDŁO szarość, POMINIĘTO czarna z obrysem.
- **Do** pisać nagłówki i napisy na naklejkach w Big Shoulders 900 wersalikami, a tekst do czytania w Archivo.
- **Do** rysować pająka i znaki stanu (▶, ✓, ✕) jako ścieżki SVG w różu i czerni.
- **Do** wyłączać animacje slap i rise przy prefers-reduced-motion.

### Don't:
- **Don't** obracać tablic, wierszy, pól ani przycisków interfejsu; obrót należy tylko do naklejek.
- **Don't** zaokrąglać naklejek w kafelki; naklejka jest ostrym prostokątem (do 3 px) albo kołem.
- **Don't** dodawać trzeciego akcentu spoza palety róż, fiolet, lila, szarość.
- **Don't** stawiać dwóch różowych akcji obok siebie; druga akcja jest ghostem.
- **Don't** wracać do płaskiej czerni z zaokrąglonymi kartami i jednym akcentem („ciemny Heardle”).
- **Don't** zastępować pająka ani znaków stanu glifami z fontu czy emoji.
