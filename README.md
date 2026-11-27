# Szpakudle

Nieoficjalna, fanowska gra: zgadnij utwór Szpaku z fragmentu 0,2 → 1 → 2 → 5 → 10 → 15 s. Tryb dzienny z archiwum, tryb bez końca, konta przez Discord, ranking i publiczne profile.

```bash
npm install
npm run dev     # http://localhost:3000 (potrzebny Postgres, patrz .env.example)
npm run songs   # odświeża shared/songs.json z Deezera
```

## Strony

- `/` strona główna (dzisiejsze statystyki, top 3, zasady, logowanie)
- `/app` gra
- `/ranking` podium + top 50
- `/u/<nick>` publiczny profil (rozkład: na którym etapie gracz zgaduje)
- `/bitwa` tworzenie bitwy i dołączanie kodem, `/bitwa/<kod>` pokój (poczekalnia, rundy, wyniki)

## Jak to działa

- Lista utworów: `shared/songs.json` (`scripts/fetch-songs.mjs`): numery Szpaku + gościnne zwrotki; każdy utwór ma Szpaku w wykonawcach.
- Audio: 30-sekundowy podgląd Deezera, pobierany świeżo przez serwer (linki Deezera wygasają).
- Runda dzienna jest prowadzona przez serwer (`server/api/daily*`): klient nie zna odpowiedzi, serwer ocenia strzały i pilnuje limitu 6 prób.
- Ranking: 1. próba = 6 pkt … 6. = 1, pudło = 0. Liczy się tylko runda dzienna skończona w swoim dniu przez zalogowanego gracza. Rundy zagrane przed zalogowaniem na tym urządzeniu przechodzą na konto.
- Bitwy: `server/api/battles/*` + `server/utils/battle.ts`. Wspólne rundy liczone z czasu startu (bez WebSocketów; pokój odpytuje stan co ~1,5 s), własne tempo z zegarem od startu rundy gracza. Wyniki nie trafiają do rankingu.
- Baza: Postgres, tabele `daily`, `users`, `games`, `battles`, `battle_players`, `battle_rounds` tworzą się same (`server/utils/db.ts`).

## Discord

1. https://discord.com/developers/applications → New Application → **OAuth2**.
2. Redirects: `http://localhost:3000/auth/discord` (dev) i `https://<twoja-domena>/auth/discord`.
3. Skopiuj **Client ID** i **Client Secret** do `NUXT_OAUTH_DISCORD_CLIENT_ID` / `NUXT_OAUTH_DISCORD_CLIENT_SECRET`.

## Dokploy

1. W projekcie dodaj **Database → PostgreSQL**, uruchom i skopiuj **Internal Connection URL**.
2. Dodaj **Application** z tego repo (build: Nixpacks; `npm run build`, start: `npm start`).
3. W *Environment* aplikacji ustaw: `DATABASE_URL`, `NUXT_APP_SECRET` (np. `openssl rand -base64 32`), `NUXT_OAUTH_DISCORD_CLIENT_ID`, `NUXT_OAUTH_DISCORD_CLIENT_SECRET`.
4. Domena → port **3000** (HTTPS, bo ciasteczko sesji jest `secure`).

## Licencja

Copyright © 2026 Patryk Dąbrowski ([Makoto](https://makoto.com.pl)).

**Kod źródłowy** jest udostępniony na licencji [GNU Affero General Public License v3.0](LICENSE) (`AGPL-3.0-only`). Możesz go używać, zmieniać i rozpowszechniać, ale jeśli udostępniasz zmodyfikowaną wersję innym, także przez sieć (np. jako stronę WWW), musisz udostępnić jej pełny kod źródłowy na tej samej licencji.

**Poza licencją AGPL (wszelkie prawa zastrzeżone):**
- nazwa „Szpakudle”, logo z pająkiem (`public/favicon.svg`, `app/components/SpiderLogo.vue`) i oprawa graficzna serwisu. Fork musi mieć własną nazwę i logo;
- dane osób trzecich: `shared/songs.json` zawiera metadane i adresy okładek z Deezera, a fragmenty audio to podglądy Deezera. Prawa do utworów, okładek i wizerunku artysty należą do ich właścicieli. Szpakudle to nieoficjalny projekt fanowski, niezwiązany ze Szpaku ani jego wydawcą.
