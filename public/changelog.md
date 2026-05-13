# Changelog

Questo file contiene le modifiche principali del progetto LiSA-capacitor.

## [28.1.0] - 2026-05-09

### Highlights
- Migliorata la gestione delle ricette social e dei codici a barre per le carte fedeltà.

### Added
- Possibilità di rimuovere gli ingredienti dalla lista della spesa quando si elimina una ricetta social (opzione "Suggerimento + Ingredienti").
- Logica intelligente di rimozione ingredienti: vengono rimossi solo gli ingredienti legati esclusivamente alla ricetta eliminata.

### Fixed
- Risolto problema nella generazione dei codici a barre: ora il formato (es. QR Code) viene rispettato correttamente indipendentemente dal maiuscolo/minuscolo inserito.
- Allineate le etichette dei formati barcode per una migliore leggibilità.
- Refactor di `removeActiveRecipe` per garantire coerenza tra i riferimenti alle ricette negli articoli.

## [27.19.0] - 2026-03-17

### Highlights
- Release di rifinitura completa del workflow scontrini con UX mobile nativa-friendly, coerenza con gestione card e nuovi controlli operativi per i prodotti rilevati.

### Added
## [28.0.0] - 2026-03-18
- Nuove unità e gruppi unità nel passo revisione: `h`, `cl`, `dl`, `gr` (in sostituzione operativa di `g`) con selezione guidata per categoria (peso/liquidi/pezzi).
- Nuovo punto di ripristino progetto in `copie/` con timestamp `20260317-201643` sui file chiave runtime/index/changelog/versione/istruzioni.

### Changed
- Selezione supermercato nello scontrino riallineata alla base card (`name/file`) usata in "Registra carta fedeltà", con propagazione logo card quando disponibile.
- UI selezione supermercato nello scontrino migrata da `select` nativo a dropdown custom, evitando il pannello grigio fullscreen su Android.
- Header scontrino arricchito con logo supermercato accanto a nome e data quando presente.
- Footer azioni revisione: rimosso il salvataggio massivo, mantenuti i pulsanti puntuali per riga + chiusura esplicita workflow.

### Fixed
- Risolto problema di stacking modali: "Registra carta fedeltà" ora si apre sempre sopra "Gestione Carte Fedeltà" e altre overlay.
- Corretto il flusso di editing post-salvataggio nelle righe scontrino (ripristino coerente colori/stato).

## [27.18.0] - 2026-03-15

### Highlights
- Release minor di consolidamento UX ricette e ricerca negozi con copertura completa dei punti vendita nel raggio.

### Added
- Nuova impostazione in Configurazione: numero minimo negozi per ricerca automatica (default 10).
- Modalita Auto nella selezione negozio spesa: estensione progressiva del raggio (0.5/1/2/5 km) fino al target minimo configurato.
- Indicatore home "Auto target" nel riquadro "Spesa presso".

### Changed
- Ricerca negozi aggiornata per rappresentare sempre i risultati nel raggio scelto (niente esclusione preventiva dei gia registrati).
- Ordinamento opzionale risultati negozi per distanza o alfabetico (A-Z), con preferenza persistente.
- Esteso supporto ricerca in modale spesa con selettore raggio rapido direttamente in UI.

### Fixed
- Gestione ricette con fonte/autore richiesto: bloccate attribuzioni non verificabili e fallback esplicito a proposta generica.
- Avviso "fonte non affidabile" integrato nella risposta ricetta finale, evitando doppia modale.

## [27.17.1] - 2026-03-14

### Fixed
- Disattivati i ganci di debug runtime nelle build di rilascio.
- Ripristinata la richiesta permessi Android per camera, galleria immagini e geolocalizzazione.
- Aggiunto fallback ZXing locale per il riconoscimento barcode/QR da foto del dispositivo.

## [27.17.0] - 2026-03-14

### Highlights
- Allineato definitivamente il packaging Android agli asset web correnti e normalizzato il comportamento dello sfondo fullscreen.

### Changed
- Strategia background aggiornata a `cover` con posizionamento `center center` per ottenere riempimento completo schermo anche con crop laterale.
- Layer sfondo mantenuto su `#root::before` per maggiore stabilita in WebView Android.

### Fixed
- Risolto il disallineamento Live Server vs Android: Gradle ora usa `src/main/assets` (output di `npx cap sync android`) invece di `src/main/assets_runtime`.
- Ripristinata coerenza di rilascio tra build installata su device e contenuti frontend aggiornati.

## [27.16.0] - 2026-03-13

### Highlights
- Separazione esplicita tra chiave Gemini (locale) e credenziali/licenza account LiSA.

### Changed
- Pipeline IA aggiornata: la chiave Gemini locale abilita direttamente le chiamate IA Google senza dipendere dal check licenza online.
- UI impostazioni e messaggi guida rinominati per chiarezza: "Chiave Gemini" distinta da account/piano LiSA.

### Fixed
- Risolto il blocco IA causato da backend auth non raggiungibile quando la chiave Gemini locale era corretta.
- Ripristinata la coerenza dark mode per sfondo: in tema scuro viene usata `LiSA_nero.jpg`.
- Corretto il colore icone Android in modalità chiara con tema bianco (icone scure su fondo chiaro).
- Rimossa la gestione opacità sfondo non più utilizzata.

## [27.15.0] - 2026-03-13

### Highlights
- Sfondo app coerente con il colore accent scelto.
- Immagine watermark ingrandita del 20%.
- Aggiunta opzione colore bianco/neutro.

### Changed
- Watermark di sfondo portato da 100vmin a 120vmin (+20%).
- Sfondo app (body background) aggiornato dinamicamente in base al colore accent selezionato (usa la tinta chiara della palette).
- Aggiunta palette colore "Bianco" nelle impostazioni aspetto con immagine LiSA_white.

## [27.14.0] - 2026-03-13

### Highlights
- Rifinita l'esperienza Impostazioni su device con coerenza tema e apertura guida in-app.

### Changed
- Pulsanti "Novita" e "Istruzioni" nelle Impostazioni allineati al comportamento tema chiaro/scuro.
- Apertura guida utente in modale in-app (non piu navigazione fuori dall'app), con layout al 90% dello schermo in verticale e orizzontale.

### Fixed
- Risolta incoerenza visiva del bottone "Novita" in dark mode.
- Eliminata la sostituzione completa dell'app quando si apre "Istruzioni".

## [27.13.0] - 2026-03-12

### Highlights
- Chiuso l'hardening operativo di produzione Aruba lato auth.

### Fixed
- Completate le attivita manuali residue: cleanup utenti test, backup DB, controllo `.env`, salvataggio `JWT_SECRET` fuori repository e verifica mailbox per recupero password.

## [27.12.0] - 2026-03-12

### Highlights
- Hardening produzione Aruba verificato con successo su endpoint pubblico.

### Fixed
- CORS produzione ristretto alle origini effettive (`https://www.sobrino.it`, `capacitor://localhost`, `https://localhost`).
- Confermata in produzione la non esposizione di `.env` e il comportamento sicuro del recupero password senza debug leakage.

## [27.11.0] - 2026-03-12

### Highlights
- Avviato hardening produzione per backend Aruba con sanitizzazione configurazione e protezione dotfile.

### Changed
- `.env.example` ripulito da valori reali e riallineato a placeholder sicuri + CORS restrittivo consigliato.
- README backend esteso con checklist hardening Aruba e test rapido CORS.

### Fixed
- `.htaccess` backend aggiornata per bloccare accesso diretto ai dotfile come `.env`.

## [27.10.0] - 2026-03-12

### Highlights
- Finalizzato passaggio produzione Auth Aruba su HTTPS e consolidata la configurazione email del recupero password.

### Changed
- Endpoint auth applicativo riallineato a `https://www.sobrino.it/LiSA/api` nei sorgenti web e runtime Android.
- Documentata configurazione consigliata Aruba per invio reset password con mailbox reale `postmaster@sobrino.it` e nome visualizzato `LiSA No Reply`.

### Fixed
- Eliminata la dipendenza operativa dall'endpoint HTTP dopo attivazione del certificato Aruba.

## [27.9.0] - 2026-03-12

### Highlights
- Aggiunto recupero password MVP con codice via email e reset direttamente dall'app.

### Added
- Endpoint backend `POST /auth/password/forgot` e `POST /auth/password/reset`.
- UI auth in-app con azione "Password dimenticata?", invio codice e impostazione nuova password.

### Changed
- Il backend crea automaticamente la tabella dei reset password se manca sul database Aruba.

## [27.7.0] - 2026-03-11

### Highlights
- Interfaccia header completamente rinnovata con effetto glass sui pulsanti.
- Microfono e invio ora usano un pulsante singolo a scomparsa.
- Area input spostata più in alto per evitare sovrapposizione con i controlli di navigazione di Android.
- Corretta la gradazione chiara nella parte bassa dello schermo in modalità scura.

### Changed
- Pulsante azioni header: effetto vetro/glass (bg-white/15 backdrop-blur) al posto del bianco pieno.
- Colori pulsanti neutrali header aggiornati per visibilità su sfondo a gradiente.
- Pulsante microfono e pulsante invio unificati: mic visibile quando textarea vuota o in registrazione; invio appare non appena il testo è presente.
- Area input lista: padding inferiore aumentato (pb-14) per evitare sovrapposizione con barra navigazione Android.
- Dark mode: corrette classi Tailwind `from-slate-100` e `via-slate-100/90` per evitare gradiente bianco in basso.
- Aggiunto `viewport-fit=cover` per pieno supporto safe-area su Android.

## [27.6.0] - 2026-03-11

### Added
- Gradiente dinamico nella testata tramite variabili CSS --lisa-accent.
- Titolo "LiSA" in bianco con text-shadow per massima leggibilità.
- Sottotitolo "Lista della Spesa Assistita con i.a." in riga singola sotto titolo e pulsanti.

## [27.5.0] - 2026-03-11

### Fixed
- Blocco CSS dark mode ripristinato e potenziato con override !important per classi Tailwind.
- Palette accento espansa a 5 livelli di colore (50/100/500/600/700).
- Modalità Auto con fallback Android WebView; classe lisa-dark applicata a html e body.

## [27.4.0] - 2026-03-11

### Highlights
- Release di allineamento build/runtime per verifica deploy su device.

### Fixed
- Mascheramento API key in Configurazione (non piu visibile in chiaro alla riapertura).
- Aggiunta sezione visibile "Altre impostazioni" all'interno della schermata Configurazione.
- Allineamento versione runtime per controllo immediato in app.

## [27.3.0] - 2026-03-11

### Highlights
- Release minor dedicata alla Fase 3: personalizzazione UI avanzata con tema e colore principale.

### Added
- Selezione tema chiaro / scuro / automatico (segue `prefers-color-scheme`) con applicazione immediata senza riavvio.
- Selezione colore principale tra 5 palette predefinite (blu, verde, viola, arancione, rosa); aggiorna CSS variable `--lisa-accent` e tutti i toggle dell'app.
- Sezione "Aspetto" nel pannello Impostazioni con controlli tema e palette.
- Persistenza preferenze aspetto in `localStorage` tra sessioni.

### Changed
- Aggiornata variabile CSS `input:checked + .slider` da colore hardcoded a `var(--lisa-accent)` per rispettare la palette scelta dall'utente.

## [27.2.0] - 2026-03-11

### Highlights
- Release minor di consolidamento Auth Major 2: sessione persistente, accesso offline controllato e rimozione biometria dal flusso utente.
- Stabilizzazione debug Android locale con strategia `adb reverse` + `localhost` per backend Auth MVP.

### Added
- Cache locale stato licenza/sessione con restore in avvio per continuita di accesso quando il backend non e raggiungibile.
- Gestione API key in impostazioni migliorata con input controllato e azione rapida di incolla.

### Changed
- Regole accesso aggiornate: richiesta password solo dopo logout esplicito o trial scaduto senza abbonamento attivo.
- Risoluzione endpoint auth resa piu robusta su device nativo per evitare endpoint LAN obsoleti in cache.

### Removed
- Rimozione completa della gestione biometrica dal flusso applicativo e dalle azioni account.

### Fixed
- Ridotti i casi di errore `Failed to fetch` su telefono durante debug locale (rete variabile) grazie a tunnel ADB e fallback coerente.

## [27.1.0] - 2026-03-10

### Highlights
- Release minor dedicata all'introduzione del flusso account (registrazione/login) in Major 2.
- Esperienza account resa piu discreta in UI con icona compatta nel gruppo azioni in alto.

### Added
- Onboarding auth minimale in app con modale bloccante quando la feature auth e attiva.
- Gestione sessione locale con verifica `GET /auth/me` al riavvio e logout rapido.
- Backend Auth MVP operativo per endpoint `register/login/me`.

### Changed
- Sostituito badge account esteso con controllo account compatto (icona top-right + mini menu).
- Aggiornata policy rete Android per supporto chiamate HTTP locali verso backend in sviluppo.

### Fixed
- Risolta differenza tra Live Server e runtime Android dovuta a sorgente asset (`assets_runtime`).
- Risolto errore `Failed to fetch` in registrazione Android con abilitazione cleartext nel manifest.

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
