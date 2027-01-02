# DartPocket

Webbapp utan byggsteg och utan externa tjänster. Fungerar offline.

- `index.html` – startskärm, utseende
- `js/i18n.js` – alla texter. Nyckeln är engelska: `T("Next: {0}", namn)`. Nytt språk = ny kolumn.
- `js/engine.js` – spelregler (x01, Cricket, Around the Clock, leg, set, ångra). Ingen DOM. `G.log` är allt som matats in; `replay` spelar upp en sparad match igen.
- `js/store.js` – all lagring. Matcherna ligger i IndexedDB (`dartpocket`), inställningar och pågående match i `dart-v2`. Data från före 2.11 (`dart-v1`) flyttas automatiskt och ligger kvar som reserv. Fält läggs till, tas aldrig bort.
- `js/voice.js` – kommentatorns repliker (en, sv, de) och val av röst
- `js/sound.js` – ljudeffekter, skapas i stunden utan ljudfiler
- `js/bot.js` – datormotståndaren (nivåer kalibreras med `node tests/kalibrera.js`)
- `js/stats.js` – statistik, ranking, inbördes möten, inläsning av säkerhetskopia. Ingen DOM.
- `js/cup.js` – turneringar: lottning, tabeller, slutspel. Ingen DOM. Sparas under `dart-cups`.
- `js/cupview.js` – vyer för turneringar
- `js/players.js` – vyer för spelare och statistik
- `js/app.js` – vyer och knappar
- `js/turns.js` – statistik ur sparade omgångar (första nio, poäng per omgång, utgångar, perioder)
- `js/checkout.js` – utgångskalkylatorn. `js/share.js` – delningsbilden. `js/qr.js` – QR-koden på TV-sidan
- `js/drills.js` – övningarnas regler, träningsråd och Ghost Mode-leg (ren logik). `js/train.js` – träningsvyerna. Sparas i `dart-train`
- `js/caller.js` – utroparen: vilka färdiga rop som hör till vilken händelse (mobil och TV)
- `js/tv.js`, `js/tvcfg.js` – TV-läget på mobilen: skickar ställningen till Firebase Realtime Database
- `tv/` – sidan som visas på TV:n (dartpocket.com/tv). `tv/rost/1–16.mp3` är kommentatorns rop (DartPocket Caller Pack, 31 dec 2026), ordningen står i `js/caller.js`
- `database.rules.json` – säkerhetsregler, klistras in i Firebase-konsolen (Realtime Database → Rules) varje gång filen ändras
- `privacy/` – integritetstext på tre språk. Uppdatera den när något nytt skickas eller sparas.
- `sw.js` – offline

Vid varje publicering: `node tools/version.js 2.11.1` höjer versionen överallt (annars får användarna inte uppdateringen), och skriv i `CHANGELOG.md`.

Test: `npm ci`, sedan `npm test` och `npm run smoke` (röktest i webbläsare). Körs också automatiskt på GitHub. Paketen behövs bara för testerna.

## Etapper
1. Spelupplevelse och säker datagrund – klar (2.0.0)
2. Spelarprofiler och statistik – klar (2.1.0)
3. Spela mot datorn – klar (2.5.0)
4. Språk (en, sv, de) – klar (2.8.0)
5. Turnering – klar (2.9.0)
6. TV-läge med ljud och firanden – byggt (2.10.1), synligt för alla sedan 2.11.1
7. Finputsning för surfplatta, TV och liggande läge
