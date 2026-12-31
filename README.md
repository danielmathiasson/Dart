# Dart – poängräknare

Webbapp utan byggsteg och utan externa tjänster. Fungerar offline.

- `index.html` – startskärm, utseende
- `js/engine.js` – spelregler (x01, Cricket, Around the Clock, leg, set, ångra). Ingen DOM.
- `js/store.js` – all lagring. Samma nyckel (`dart-v1`) sedan första versionen; fält läggs till, tas aldrig bort.
- `js/voice.js` – kommentatorns repliker (sv, en) och val av röst
- `js/sound.js` – ljudeffekter, skapas i stunden utan ljudfiler
- `js/app.js` – vyer och knappar
- `sw.js` – offline. **Höj `VERSION` vid varje publicering**, annars får användarna inte uppdateringen.

Test: `node --test tests/engine.test.js`

## Etapper
1. Spelupplevelse och säker datagrund – klar (2.0.0)
2. Spelarprofiler och statistik
3. Spela mot datorn
4. Språk (sv, en, de)
5. Turnering
6. TV-läge
7. Finputsning för surfplatta, TV och liggande läge
