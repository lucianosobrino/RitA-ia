# RitA - Assistente Intelligente per il Parcheggio

**RitA** è un'applicazione React/Capacitor per la gestione intelligente del parcheggio con assistente vocale AI integrato. Supporta geolocalizzazione, integrazione con app parcheggio (EasyPark, Telepass, MooneyGo, ParkAppy, DropTicket) e cronologia completa. Progettata per funzionare come app mobile (Android).

## Funzionalità principali

- **Assistente vocale AI**: comandi e risposte via voce (text-to-speech e speech recognition).
- **Integrazione app parcheggio**: accesso rapido a EasyPark, Telepass, MooneyGo, ParkAppy, DropTicket direttamente dall'app.
- **Geolocalizzazione**: salvataggio automatico posizione parcheggio, geocodifica indirizzi.
- **Cronologia parcheggi**: traccia completa dei tuoi parcheggi con date, orari e posizioni.
- **Gestione mezzi**: salvataggio multipli mezzi (auto, moto, bici) con dettagli personalizzati.
- **Appunti intelligenti**: salva note sul parcheggio, zone critiche e preferenze locali.
- **Modalità offline**: consulta cronologia e dettagli anche senza connessione.
- **Personalizzazione**: temi, font, colori e preferenze AI personalizzate.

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
   npm run build && npm run sync:embedded-version && npx cap sync android && cd android && gradlew.bat assembleDebug
   ```

## Stack tecnologico

- **React 18** + **Vite**
- **Capacitor** (plugin: Camera, Geolocation, Preferences, Share, Speech Recognition)
- **TailwindCSS** per lo stile
- **Gemini AI** per suggerimenti e classificazione
- **LocalStorage** per persistenza dati offline

## Personalizzazione e AI

- Configura chiave API Gemini per attivare l'assistente AI avanzato.
- Personalizza comportamento assistente, scegli voce e velocità text-to-speech.
- Salva preferenze per app parcheggio (associa app a zone geografiche).
- Gestisci cronologia e appunti, esporta dati parcheggi.

## Sicurezza e privacy

- Crittografia dati locali, nessun tracciamento intrusivo.
- Privacy policy disponibile in app.
- Dati di geolocalizzazione memorizzati solo localmente sul dispositivo.

## Contribuire

Pull request e segnalazioni sono benvenute! Consulta la documentazione tecnica in `docs/` per dettagli su API, struttura e convenzioni.

---
