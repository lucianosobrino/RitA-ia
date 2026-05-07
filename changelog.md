# Changelog

Questo file contiene le modifiche principali del progetto LiSA-capacitor.

## [27.0.0] - 2026-03-09

### Highlights
- Major release di consolidamento UX, stabilita e qualita codice.
- Avvio app piu fluido con rimozione del doppio flash percepito in bootstrap.
- Pulizia warning principali su file guida e miglioramento accessibilita UI.

### Changed
- Refactor e pulizia progressiva di `src/runtime-app.jsx` su accessibilita e attributi UI.
- Riduzione consistente di inline style non necessari nelle sezioni principali dell'interfaccia.
- Aggiornamento e semplificazione guida utente `www/help.html`.

### Fixed
- Corretta struttura HTML e hardening link esterni in pagine guida (`help.html`, `apikey.html`).
- Migliorata consistenza tra asset web e copie runtime Android.
- Ridotto rumore in Problems causato da file di backup/copia non operativi.

### Notes
- Alcuni warning CSS su `output.css` restano non bloccanti e legati a compatibilita cross-browser su file generato.
- Build JS e pipeline CSS risultano operative.

## [26.x Legacy]

- Storico versioni precedenti mantenuto in continuita nei commit e nelle note di rilascio interne.
- Le release `v26M01*` e `v26F20*` hanno introdotto: gestione negozi/fidelity evoluta, ottimizzazioni storage, miglioramenti IA e rifiniture UI.
