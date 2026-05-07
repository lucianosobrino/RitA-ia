# LiSA - Lista Spesa Assistita

**LiSA** è un'applicazione React/Capacitor per la gestione avanzata della lista della spesa, con supporto per reparti, ricette, negozi, tessere fedeltà, suggerimenti AI e backup cloud. Progettata per funzionare come app mobile (Android).

## Funzionalità principali

- **Lista della spesa intelligente**: aggiunta rapida prodotti, gestione reparti, spunta, ordinamento e suggerimenti.
- **Ricette e AI**: ricerca, salvataggio e aggiunta ingredienti da ricette, suggerimenti pratici tramite AI (Gemini).
- **Gestione negozi e tessere**: salvataggio negozi preferiti, carte fedeltà, barcode, gestione geolocalizzazione.
- **Personalizzazione**: temi, font, colori, modalità social, backup/ripristino dati, esportazione/importazione.
- **Modalità offline**: funziona anche senza connessione, con sincronizzazione dati locale.
- **Sicurezza**: autenticazione, gestione licenze, backup cloud, privacy.

## Struttura del progetto

- `src/` — Sorgente React (componenti, hook, utility)
- `public/` — Asset statici, HTML, immagini, help
- `android/` — Progetto Android per build native con Capacitor
- `scripts/` — Script di supporto (sync, fix, ecc.)
- `docs/` — Documentazione tecnica e guide
- `www/` — Output build per distribuzione web/app

## Avvio rapido

1. **Installazione dipendenze**

   ```sh
   npm install
   ```

2. **Avvio sviluppo**

   ```sh
   npm run dev
   ```

3. **Build produzione**

   ```sh
   npm run build
   ```

4. **Build Android**
   ```sh
   npm run android:build
   ```

## Stack tecnologico

- **React 18** + **Vite**
- **Capacitor** (plugin: Camera, Geolocation, Preferences, Share, Speech Recognition)
- **TailwindCSS** per lo stile
- **Gemini AI** per suggerimenti e classificazione
- **LocalStorage** per persistenza dati offline

## Personalizzazione e AI

- Attiva/disattiva AI e scegli il modello Gemini dalle impostazioni.
- Personalizza reparti, categorie, temi, font e colori.
- Gestisci backup, esporta/importa dati, ripristina ricette e negozi.

## Sicurezza e privacy

- Autenticazione utente, gestione licenze e backup cloud.
- Privacy policy disponibile in app e su [sito ufficiale](https://www.sobrino.it/LiSA/privacy-policy.html).

## Contribuire

Pull request e segnalazioni sono benvenute! Consulta la documentazione tecnica in `docs/` per dettagli su API, struttura e convenzioni.

---
