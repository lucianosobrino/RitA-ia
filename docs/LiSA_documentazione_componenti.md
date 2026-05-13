# LiSA – Documentazione Componenti

**Ultimo aggiornamento:** 09/05/2026

Questo documento riassume la struttura tecnica e la logica dei principali moduli che compongono l’applicazione LiSA. È un riferimento da aggiornare a ogni nuova implementazione o modifica.

---

## 1. Struttura generale del progetto

- **src/** – Sorgente React: componenti, hook, utility, logica principale app
- **public/** – Asset statici: HTML, immagini, help, policy, changelog, versioni
- **android/** – Progetto Android nativo (Capacitor): build, risorse, manifest, gradle
- **scripts/** – Script di supporto (sync, fix, batch)
- **docs/** – Documentazione tecnica e guide operative
- **www/** – Output build per distribuzione web/app

---

## 2. Moduli principali e logica implementata


### 2.1 Frontend React (src/)

- **App.jsx**  
  Componente principale. Gestisce:
  - Stato globale: lista prodotti, reparti, ricette, negozi, tessere, cronologia, impostazioni, autenticazione, licenze, IA.
  - Logica UI: apertura/chiusura modali, drag&drop, suggerimenti, gestione errori, backup, import/export dati.
  - Integrazione con hook custom (es. useGemini, useAuth, useShoppingList).
  - Gestione flussi: aggiunta prodotti, ricette, negozi, carte, scontrini, impostazioni, AI.

- **main.jsx**  
  Entry point React. Monta `<App />` su `#root`.

- **index.css**  
  Stili globali, temi, palette colori, dark mode, variabili CSS.

- **components/**  
  Componenti UI modulari:
  - **Header.jsx**: barra superiore, logo, menu, stato licenza, shortcut impostazioni.
  - **auth/AuthGate.jsx**: gestione autenticazione, login, registrazione, recupero password, gating licenza.
  - **modals/**: modali per diagnostica IA, gestione chiavi, archivio ricette/appunti, crop logo, stato licenza, impostazioni avanzate.
    - **ProductPriceModal.jsx**: storico prezzi di un prodotto, confronto prezzi tra supermercati, visualizzazione dettagliata, filtri "simili"/"stessa descrizione".
    - **PricesModal.jsx**: gestione foto scontrini/cartellini, analisi AI prezzi, storico economico, workflow revisione, caricamento/eliminazione immagini, trigger analisi.
  - **layout/**: layout e struttura visiva.

  - **price-map-viewer.html** (public/): visualizzazione mappa prezzi, confronto geografico tra supermercati, codifica colori best/mid/worst, elenco prezzi per store.

- **hooks/**  
  Hook custom:
  - **useGemini.js**: gestione chiamate API Gemini, fallback modelli, diagnostica, throttling, error handling.
  - **useAiProcessor.js**: parsing richieste utente, classificazione, suggerimenti, riassegnazione prodotti/reparti via IA.
  - **useAuth.js**: autenticazione, gestione sessione, licenze, gating funzionalità.
  - **useShoppingList.js**: logica lista prodotti, reparti, spunta, ordinamento, cronologia.
  - **useReceipts.js**: gestione scontrini, parsing AI, storico prezzi, indicizzazione, normalizzazione, integrazione con modali prezzi.

- **utils/**  
  Utility:
  - **aiUtils.js**: costanti, diagnostica, parsing errori, gestione quota IA.
  - **productUtils.js**: normalizzazione nomi prodotto, scoring similarità, storico prezzi, funzioni di confronto e ordinamento prezzi.
  - **storage.js**: wrapper storage locale/Capacitor Preferences.
  - **storeUtils.js**: normalizzazione dati negozi/card, merge, scoring, identity.

---



- **public/help.html, help/**: manuale utente, guide pratiche, FAQ, istruzioni per ogni funzione (aggiunta prodotti, reparti, ricette, negozi, IA, cronologia, impostazioni, troubleshooting).
- **public/ai-policy.html**: policy IA, argomenti gestibili, limiti, privacy.
- **public/privacy.html**: privacy policy, permessi richiesti, dati trattati, finalità.
- **public/prompts/**: prompt di estrazione prodotti, template IA.
- **public/cards/cards.txt**: elenco carte fedeltà supportate.
- **docs/STRUTTURA_RUNTIME_APP.md**: schema dettagliato struttura JSX, flussi modali, funzioni principali, schema mermaid.
- **docs/PIANO_OPERATIVO_MAJOR_2.md**: roadmap tecnica, sicurezza, licensing, build Android, pubblicazione.
- **docs/istruzioniPubblicazione.txt**: step-by-step build, sync, packaging, pubblicazione, batch.

---



- **app/src/main/java/it/sobrino/LiSA/MainActivity.java**: entry point Android, bridge Capacitor.
- **app/build.gradle, build.gradle, variables.gradle**: configurazione build, versionamento, dipendenze, signing.
- **app/src/main/res/**: risorse grafiche, layout, stringhe, temi, icone.
- **app/src/main/AndroidManifest.xml**: permessi, intent, provider, configurazione app.

---


## 3. Flussi logici principali

- **Gestione lista spesa**: aggiunta, spunta, drag&drop, categorie, suggerimenti IA, cronologia.
- **Ricette**: ricerca, parsing ingredienti, IA, archivio, conferma, varianti.
- **Negozi e carte**: anagrafica, barcode, logo, preferiti, scoring, merge, gestione card.
  - **Scontrini/economica**: foto, parsing IA, storico, analisi, workflow revisione, estrazione prezzi, confronto prezzi, gestione storico prezzi prodotto, price map.
  - **Gestione prezzi**: estrazione prezzi da scontrini/cartellini tramite AI, confronto storico prezzi per prodotto, visualizzazione dettagliata (ProductPriceModal), price map geografica (price-map-viewer.html), filtri similarità, codifica colori best/mid/worst, normalizzazione e scoring nomi prodotto, utility di confronto, workflow revisione prezzi, analisi foto cartellini.
- **Autenticazione/licenze**: login, registrazione, trial, gating IA, backup cloud.
- **Impostazioni**: tema, font, colore, preferenze, chiave IA, backup, import/export.
- **Diagnostica IA**: log attività, quota, errori, fallback modelli, troubleshooting.

---

## 4. Aggiornamento documento

- Aggiornare questa documentazione a ogni nuova feature, refactor o modifica rilevante.
- Usare descrizioni chiare e sintetiche per ogni nuovo modulo o componente.
- Segnalare qui eventuali deprecazioni o rimozioni di moduli.

---

**Per dettagli su una sezione/modulo specifico, consultare i file di riferimento o chiedere approfondimento.**
