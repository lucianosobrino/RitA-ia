# LiSA - Documentazione Tecnica Interna

## 1. Scopo
Questo documento descrive la struttura interna del programma LiSA per facilitare manutenzione, onboarding e debug.

## 1.1 Aggiornamento release 27.17.0 (2026-03-14)
## 1.2 Major Release 28.0.0 (2026-03-18)

### Punto di Ripristino Definitivo
- Tutti i punti di ripristino non definitivi sono stati rimossi, mantenendo solo quelli con "definitivo".
- Versione aggiornata a 28.0.0 (major).
- Changelog, istruzioni e documentazione tecnica allineati.
- Vedi `copie/` per restore point definitivo:
	- changelog_root_ripristino_definitivo_20260315-130549.md
	- changelog_www_ripristino_definitivo_20260315-130549.md
	- index_ripristino_definitivo_20260315-130549.html
	- runtime-app_ripristino_definitivo_20260315-130549.jsx
	- versione_ripristino_definitivo_20260315-130549.txt
	- comePubblicare_ripristino_definitivo_20260315-130549.txt

### Sintesi Major
- Consolidamento di tutte le funzionalità recenti: workflow scontrini, UX mobile, gestione card, controllo prodotti, personalizzazione UI, licensing, onboarding, sicurezza.
- Documentazione aggiornata per onboarding e pubblicazione.

- `android/app/src/main/assets/public/*`: copia runtime degli asset web (sorgente utilizzata dal packaging Android).

## 3. Flusso Runtime
1. `www/index.html` carica React/ReactDOM e poi sceglie il runtime:
- in Live Server su `localhost`/`127.0.0.1` prova a caricare direttamente `src/runtime-app.jsx` tramite Babel standalone per vedere subito le modifiche sorgente;
- in produzione o runtime nativo continua a caricare `www/js/runtime-app.js`.
2. `runtime-app.jsx` inizializza handler globali error/unhandledrejection.
3. Il componente `App` gestisce:
- stato lista prodotti
- classificazione/input IA
- sezioni negozi e fidelity
- modali e notifiche UI
4. Persistenza locale via `localStorage` e media via `IndexedDB` per contenuti pesanti.

## 4. Sezioni principali in `runtime-app.jsx`
- Bootstrap e utility globali.
- `SwipeToDeleteHistoryItem`: componente utility per cronologia.
- `App`: macro-sezioni logiche:
- stato e useEffect di persistenza
- gestione input e suggerimenti
- pipeline IA (`processWithAI`)
- gestione ricette
- gestione negozi/tessere
- rendering finale JSX

## 5. Linee guida manutenzione
- Conservare backup in `copie/` prima di patch significative.
- Preferire patch piccole e verificabili.
- Evitare modifiche dirette ai file generati (`www/js/*`, `www/output.css`) se la sorgente e disponibile.
- Quando si modifica `www/*`, eseguire `npx cap sync android` per sincronizzare `android/app/src/main/assets/public/*`.

## 6. Build e Sync
- Build JS: `npm run build:js`
- Build CSS: `npm run build:css`
- Sync runtime Android: `npx cap sync android` (aggiorna `android/app/src/main/assets/public/*`)

## 7. Convenzioni di leggibilita
- Indentazione: 2 spazi.
- Commenti: brevi, orientati al "perche" della sezione, non ovvi.
- Nomi: mantenere coerenza tra stato React e chiavi di persistenza (`chef_*`).

## 8. Punti sensibili

## 9. Stato integrazione Auth Aruba (2026-03-13)

Dettaglio tecnico blocker risolto:
 info@sobrino.it
- Mitigazione applicata: configurazione Capacitor Android per mixed content + percorso HTTP nativo su runtime auth.

Hardening ancora aperto (produzione):
- Nessun blocker tecnico critico aperto lato endpoint/auth; mantenere monitoraggio operativo periodico su CORS, mailbox reset e rotazione segreti.
