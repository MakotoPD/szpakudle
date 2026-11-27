---
version: 1
slug: "app-pages-app-vue"
primary_target: "app/pages/app.vue"
related_targets: ["app/pages/index.vue","app/pages/ranking.vue","app/pages/u/[nick].vue"]
---

# Szpakudle: świat „Vlepki” (cała aplikacja)

Scope: redesign całej aplikacji (gra `/app` jako powierzchnia wiodąca, tryb Operate; strona główna `/` dziedziczy świat w trybie Persuade; ranking i profil). Przypięte przez użytkownika: czarne tło, różowy pająk w logu (własny rysunek), akcenty róż + fiolet. Funkcje i teksty bez zmian.

## Direction contract

THESIS: Gra to czarna skrzynka na osiedlu oklejona vlepkami. Logo, akcje i wyniki prób to wycinane winylowe naklejki z białym obrysem, przyklejone do matowej, ziarnistej czerni. Odrzuca domyślny „ciemny Heardle”: płaską czerń, zaokrąglone karty i jeden akcent.

OWN-WORLD: Matowa czerń #0b0b0c z drobnym ziarnem farby. Tablice #121214 z linią 1 px #2a2a2f i narożnikiem 8 px. Naklejki: róż #ff1a8c, fiolet #8b3dff, lila #b89cff, szarość #a9a3b1; każda ma biały obrys 2 px #f4f1f6 i cień. Obrót mają tylko naklejki (logo, wordmark, kod dnia, pieczątki wyników). Fonty: Big Shoulders Display 900 wersalikami na naklejkach i nagłówkach, Archivo w interfejsie. Oś czasu to paski różowej taśmy.

STORY: Fan wchodzi z linku i widzi naklejkę-pająka oraz kod dnia SZPK-007. Wciska różową naklejkę Play i zgaduje. Każdy wynik zostaje przyklejony jako naklejka: TRAFIONE róż, DOBRY ALBUM fiolet, PUDŁO szarość, POMINIĘTO pusty obrys. Na koniec widzi kartę odpowiedzi i wykres innych graczy. Podium z naklejek jest na stronie głównej i w rankingu, nie w grze.

FIRST VIEWPORT: Telefon 390 (gra): u góry nawigacja z naklejką-pająkiem i wordmarkiem; przełącznik trybu; kod dnia jako fioletowa naklejka między strzałkami. Niżej tablica z osią taśmy 0,2–15 s i sześcioma wierszami prób, różowa okrągła naklejka Play z czasem, wyszukiwarka i Pomiń. Desktop: ta sama tablica (ok. 452 px) na środku czerni.

FORM: Vlepki (pozycja 6 na mojej liście), seed: ce19dddf77d18c1a. Ruch-podpis: wynik próby „przyklejany” jako naklejka (opada z obrotem i osiada).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
