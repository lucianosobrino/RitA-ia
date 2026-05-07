# LiSA - Piano Operativo Major 2

Data: 2026-03-09
Versione piano: 2.1
Ultimo aggiornamento: 2026-03-14 (release minor 27.17.0 pubblicata con fix packaging Android assets e sfondo fullscreen cover/center)

## 0. Registro avanzamento (vivo)
Questa sezione verra aggiornata ad ogni step eseguito per tracciare in modo operativo cosa e stato completato e cosa manca.

### 0.1 Stato macro-fasi
| Fase | Stato | Note |
|---|---|---|
| Fase 0 - Fondazione | Completata | Auth MVP scaffold, endpoint base e baseline runtime consolidati su ambiente reale |
| Fase 1 - Auth in App | Completata | Onboarding/login/logout + persistenza sessione consolidati e validati |
| Fase 2 - Trial e licensing | In corso | Endpoint trial/licensing disponibili, ma policy IA disaccoppiata dal check licenza online (chiave Gemini locale): da riallineare regole business definitive |
| Fase 3 - Personalizzazione UI avanzata | Completata MVP | Tema chiaro/scuro/auto + 5 palette colori accent + CSS dark mode integrato |
| Fase 3 - UX Header/Input rifinita | Completata | Glass header, toggle mic/send, dark mode bottom fix, safe area padding |
| Fase 4 - Billing Google Play | Da fare | Richiede account Play e prodotti configurati |
| Fase 5 - Hardening e release | In corso | Hardening backend chiuso; restano pagine legali, rollout e materiale store |

### 0.2 Log operativo sintetico
- 2026-03-14: aggiunte nel piano le puntualizzazioni compliance Play richieste dall'utente: naming store listing, disclosure trasparente su uso IA, gestione API key utente con requisiti minimi di sicurezza/documentazione e checkpoint temporali di pubblicazione.
- 2026-03-14: pubblicata release minor `27.17.0`; risolto disallineamento Live Server vs Android correggendo `android/app/build.gradle` su `src/main/assets` (allineato a `npx cap sync android`), introdotta strategia sfondo `cover` + `center center` per riempimento completo schermo con crop laterale controllato.
- 2026-03-13: chiarimento stato piano: Fase 0 marcata come completata; Fase 2 resta in corso non per blocchi tecnici, ma per decisione prodotto su policy finale tra chiave Gemini locale e regole licensing LiSA.
- 2026-03-13: pubblicata release minor `27.16.0`; separata la chiave Gemini locale dalla licenza/account LiSA (pipeline IA non bloccata da check licenza online), rinominata UI "Chiave Gemini", ripristino `LiSA_nero.jpg` in dark mode, fix icone Android su tema bianco e rimozione gestione opacità sfondo.
- 2026-03-13: pubblicata release minor `27.14.0` con fix UX impostazioni: pulsante "Novita" coerente in dark mode, pulsante "Istruzioni" convertito da navigazione pagina a modale in-app con dimensione `90vw x 90vh`.
- 2026-03-09: creato il piano operativo Major 2.
- 2026-03-09: aggiunta sezione di tracking "vivo" (stati fase + log sintetico).
- 2026-03-09: avviata implementazione Fase 0 con nuovo servizio `services/auth-mvp` (struttura progetto, dipendenze, configurazione env, persistenza JSON iniziale).
- 2026-03-09: implementati endpoint backend `GET /health`, `POST /auth/register`, `POST /auth/login`, `GET /auth/me` con JWT e hashing password bcrypt.
- 2026-03-09: smoke test locale completato con esito positivo su ciclo completo health->register->login->me.
- 2026-03-09: introdotta configurazione preparatoria lato app in `src/runtime-app.jsx` (`window.lisaAuthConfig`) con feature flag default OFF per non alterare il comportamento corrente.
- 2026-03-09: implementato onboarding auth minimo in app (`src/runtime-app.jsx`) con modale bloccante login/registrazione solo se feature flag auth e attivo.
- 2026-03-09: aggiunta gestione sessione locale (persist token, verifica `GET /auth/me` al riavvio, logout) senza impatto quando il flag auth e disattivato.
- 2026-03-09: validazione tecnica completata con `npm run build:js` (compilazione Babel OK).
- 2026-03-10: attivato flag auth in `www/index.html`, eseguito `npx cap sync android` con successo e avviato backend locale su `http://localhost:8085`.
- 2026-03-10: tentativo deploy Android bloccato per assenza device (`adb: no devices/emulators found`, `:app:installDebug` fallito su "No connected devices").
- 2026-03-10: device nuovamente connesso (`adb devices`), tunnel `adb reverse tcp:8085 tcp:8085` riapplicato e `:app:installDebug` completato con successo (APK installato su 1 device).
- 2026-03-10: connessione USB stabilizzata (`ZY22KPNZTS`), tunnel `adb reverse` attivo e app avviata su device per test end-to-end onboarding auth.
- 2026-03-10: risolta anomalia "modale auth visibile solo in Live Server": Android usa `android/app/src/main/assets_runtime` (da `sourceSets` in `android/app/build.gradle`), quindi copiati asset aggiornati `www/*` in `assets_runtime/public` e reinstallato APK con esito positivo.
- 2026-03-10: risolto errore registrazione Android `Failed to fetch` abilitando `android:usesCleartextTraffic="true"` in `AndroidManifest.xml` (fetch verso `http://localhost:8085`), poi reinstall APK e riavvio app con tunnel `adb reverse`.
- 2026-03-10: pubblicata release minor `27.1.0` con note login/auth nel changelog (`www/changelog.md` + `changelog.md`) e sincronizzazione metadata runtime Android (`assets_runtime/public/versione.txt`, `assets_runtime/public/changelog.md`).
- 2026-03-10: consolidamento Fase 1 completato con test matrix Auth API (health=OK, register=201, weak password=400, duplicate=409, login=OK, me invalid token=401, me valid token=OK) e build frontend `npm run build:js` positiva.
- 2026-03-10: avviata Fase 2 con MVP licensing: nuovi endpoint backend `GET /license/status` e `POST /license/consume`, calcolo stato trial (30 giorni) + limite IA giornaliero post-trial (default 5), integrazione app con consumo quota prima della pipeline IA e badge compatto stato licenza in header account.
- 2026-03-10: verifica tecnica Fase 2 MVP completata: `npm run build:js` OK e smoke licensing con utente nuovo (`/license/status` => `tier=trial`, `/license/consume` => incremento contatore `aiUsedToday: 0 -> 1`).
- 2026-03-10: deploy Android Fase 2 eseguito con script `scripts/android-safe-sync.ps1` (build debug OK), installazione su device `ZY22KPNZTS` (`:app:installDebug` riuscito) e tunnel USB backend confermato (`adb reverse tcp:8085 tcp:8085`).
- 2026-03-10: aggiunta schermata dedicata "Stato piano" in app (menu account) con refresh live da `GET /license/status` e dettagli trial/quota giornaliera IA; validazione `npm run build:js` OK, redeploy Android completato e tunnel backend riconfermato.
- 2026-03-10: miglioramenti UX auth pre-prosecuzione: occhietto mostra/nascondi password in login/registrazione, supporto accesso biometrico (abilita/disabilita impronta + login con impronta per sessione salvata) e compattazione action bar superiore per ridurre ingombro dopo badge trial; build + install Android completati con plugin biometrico sincronizzato.
- 2026-03-10: fix visibilita biometria su richiesta utente: azione impronta resa sempre visibile nel menu account (anche quando non disponibile), con messaggi guida espliciti per Live Server/dispositivo non configurato; rebuild e reinstall Android completati.
- 2026-03-10: su segnalazione utente eseguito backup preventivo `copie/runtime-app_backup_biometricfix_<timestamp>.jsx`; fixato falso negativo biometria su telefono (fallback a `registerPlugin('NativeBiometric')`) e sostituiti i messaggi biometrici con modale semplice senza textarea/bottone "Invia"; nuova build/install Android completate.
- 2026-03-10: completato step UX auth richiesto: aggiunto checkbox login "Rimani collegato" (payload `rememberMe` verso backend con TTL token esteso configurabile), introdotto flow biometrico guidato con CTA "Apri impostazioni" + "Riprova", build frontend OK (`npm run build:js`) e reinstall Android debug riuscita su device collegato.
- 2026-03-11: risolta incompatibilita toolchain Android su dipendenze AndroidX aggiornando AGP a `8.9.1`; validati `npm run android:safe-sync:cap` e installazione debug su device.
- 2026-03-11: ridefinita policy auth richiesta: biometria rimossa dal flusso utente, accesso persistente mantenuto tra riaperture e richiesta password solo dopo logout esplicito o trial scaduto senza abbonamento.
- 2026-03-11: completata integrazione cache licenza/sessione per continuita offline (quando valida) con restore automatico all'avvio e fallback server-safe alla riconnessione.
- 2026-03-11: stabilizzato debug auth locale su rete variabile con strategia `adb reverse tcp:8085 tcp:8085` + `localhost` su app nativa, evitando ri-configurazioni continue dell'IP LAN.
- 2026-03-11: pubblicata release minor `27.2.0` con aggiornamento `changelog.md`, `www/changelog.md`, `assets_runtime/public/changelog.md` e metadata versione runtime.
- 2026-03-11: implementata Fase 3 personalizzazione UI (tema chiaro/scuro/auto via `html.lisa-dark`, 5 palette accent via CSS variable `--lisa-accent`, persistenza localStorage); sezione "Aspetto" aggiunta nel pannello impostazioni app; build Babel OK.
- 2026-03-11: pubblicata release minor `27.3.0` con note Fase 3 in tutti i changelog e metadata versione.
- 2026-03-11: dark mode CSS potenziato con override !important per palette Tailwind; palette accent espansa a 5 livelli; modalità auto con fallback Android WebView; v27.5.0.
- 2026-03-11: header testata restyling: gradiente --lisa-accent-700/600/500, titolo LiSA bianco con text-shadow, sottotitolo "Lista della Spesa Assistita con i.a." in riga unica sotto; v27.6.0.
- 2026-03-11: glass effect pulsanti header (bg-white/15 backdrop-blur, colori white/75 per pulsanti neutri, dividers white/40); dark mode fix gradiente inferiore (from-slate-100/via-slate-100 overridati in dark); textarea spostata più in alto (pb-14); pulsante mic/send unificato: mic default, invio appare appena c'è testo; viewport-fit=cover; v27.7.0.
- 2026-03-12: backend Aruba pubblicato su path `http://www.sobrino.it/api` (setup path-based senza sottodominio API dedicato), endpoint `GET /health` validato con esito positivo.
- 2026-03-12: risolti blocker integrazione Aruba: routing path `/api` su hosting condiviso, fix query login PDO (`Invalid parameter number`), pass-through header Authorization via `.htaccess` + fallback server; smoke test API completato (register/login/me/license-status) con esito positivo.
- 2026-03-12: individuata causa blocco in app Android (`Mixed Content`: WebView `https://localhost` -> API `http://www.sobrino.it/api`); applicata mitigazione runtime su app (config Capacitor Android + chiamate native HTTP) e validato login da dispositivo con utente reale.
- 2026-03-12: conferma utente finale: flusso app operativo, errore di rete risolto; stato residuo aperto solo su hardening produzione (HTTPS Aruba + CORS ristretto + cleanup utenti test).
- 2026-03-12: aggiunto recupero password MVP: endpoint `POST /auth/password/forgot` + `POST /auth/password/reset`, tabella runtime `auth_password_reset_tokens`, invio codice via email e nuova UI in-app per reset password da telefono.
- 2026-03-12: certificato Aruba attivato e endpoint migrato a `https://www.sobrino.it/api`; sorgente app, asset web e runtime Android riallineati a HTTPS, build Android reinstallata e login confermato funzionante.
- 2026-03-12: chiarita configurazione invio email recupero password su Aruba: usare mailbox reale `postmaster@sobrino.it` come mittente effettivo e nome visualizzato `LiSA No Reply`; recapito email da validare dopo aggiornamento `.env` sul server.
- 2026-03-12: hardening repo completato: `.env.example` sanitizzato con placeholder e CORS produzione restrittivo, `.htaccess` rinforzata contro accesso ai dotfile. Verifica remota: `https://www.sobrino.it/api/.env` risponde `404`, ma il server pubblico espone ancora `Access-Control-Allow-Origin: *` finche il `.env` Aruba non viene aggiornato manualmente.
- 2026-03-12: utente ha applicato aggiornamento `.env` su Aruba; verifica remota completata con esito positivo: `.env` non esposto (`404`), CORS negato per origin estranee e consentito solo per `https://www.sobrino.it` e `capacitor://localhost`, endpoint `auth/password/forgot` operativo senza debug leakage.
- 2026-03-12: preparato script operativo `services/auth-php-aruba/cleanup_test_users.sql` per rimozione sicura degli utenti test via phpMyAdmin.
- 2026-03-12: completata pulizia produzione lato operativo: utenti test rimossi, backup DB archiviato in `copie/`, controllo `.env` eseguito, `JWT_SECRET` salvato fuori repository e mailbox reset password verificata con esito positivo.

### 0.3 Regola di aggiornamento ad ogni richiesta
Ad ogni step implementato verranno aggiornati sempre questi tre punti:
1. Stato fase coinvolta (Da fare / In corso / Completata).
2. Log operativo sintetico con data e output concreto.
3. Prossimo step consigliato, con prerequisiti chiari.

## 1. Obiettivo
Major Release 28.0.0 (2026-03-18)

### Punto di Ripristino Definitivo
- Tutti i punti di ripristino non definitivi rimossi, mantenuti solo quelli con "definitivo".
- Versione aggiornata a 28.0.0 (major).
- Changelog, istruzioni, documentazione tecnica allineati.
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

Realizzare la Major 2 introducendo:
1. Registrazione utente (email + password).
2. Gestione prova gratuita 30 giorni con downgrade funzionale post-trial.
3. Personalizzazione avanzata interfaccia (colori, font, chiaro/scuro).

In parallelo, definire tutto il percorso per la pubblicazione su Google Play Store e la monetizzazione professionale.

## 2. Nota importante su formato build per Store
Per pubblicare su Google Play NON si usa ADB come formato distribuzione.
- ADB e uno strumento di debug/installazione su dispositivo.
- Per lo Store serve un pacchetto AAB (`.aab`), firmato correttamente.

## 3. Visione architetturale consigliata
## 3.1 Frontend/App (gia esistente)
- Capacitor + Web app (`www` + `src/runtime-app.jsx`).
- Nuovi moduli UI:
- schermata onboarding/registrazione
- schermata stato licenza/prova
- schermata tema avanzata

## 3.2 Backend (da introdurre, consigliato su tuo dominio)
Uso consigliato del dominio disponibile (Windows o Linux):
- API Auth: registrazione, login, refresh token.
- API Licensing: attivazione trial, verifica stato piano, regole funzionali.
- API Events: log minimi anonimi/funzionali (opzionale ma utile).
- API Notification opt-in: canale per aggiornamenti/news (solo consenso esplicito).

Stack suggerito (una delle due opzioni):
- Opzione A: Node.js + PostgreSQL + Redis.
- Opzione B: Python FastAPI + PostgreSQL + Redis.

Prerequisiti di sicurezza minimi:
- HTTPS obbligatorio (certificato valido).
- Password hash con Argon2 o bcrypt.
- JWT a breve durata + refresh token revocabile.
- Rate limit su login/register/recovery.
- Audit log essenziale su azioni sensibili.

## 4. Macro-funzionalita Major 2
## 4.1 Registrazione utente
Funzionalita:
- Primo avvio: onboarding con registrazione o login.
- Campi minimi: email, password.
- Flusso consigliato: verifica email (OTP o link).
- Consenso privacy e termini prima di completare registrazione.

Regole funzionali:
- Utente non autenticato: accesso consentito solo a modalita limitata (configurabile).
- Utente autenticato: accesso a trial/licenza in base allo stato server.

Criteri di accettazione:
- Registrazione valida crea account e sessione.
- Login persistente dopo riavvio app.
- Logout pulisce token locali.
- Errori comuni gestiti con messaggi chiari (email gia usata, password debole, rete assente).

## 4.2 Gestione prova (30 giorni) e downgrade
Funzionalita:
- Trial parte alla prima attivazione account (timestamp lato server).
- Durante trial: tutte le funzioni disponibili.
- Scaduto il trial: downgrade automatico secondo policy business.

Policy downgrade proposta (configurabile):
- IA limitata a X richieste/giorno (esempio: 5).
- Ricette avanzate disabilitate.
- Funzioni base lista sempre disponibili.

Antimanomissione consigliata:
- Fonte verita licenza/trial lato server.
- Cache locale firmata con scadenza breve per uso offline limitato.
- Alla riconnessione: riallineamento obbligatorio stato licenza.

Criteri di accettazione:
- Trial attivo per 30 giorni reali lato server.
- Scadenza applica limiti senza bloccare funzioni base.
- Se acquisto completato, limiti rimossi in tempo reale o al primo refresh licenza.

## 4.3 Personalizzazione interfaccia avanzata
Funzionalita:
- Selezione tema chiaro/scuro/automatico.
- Scelta palette colori (set predefiniti + eventuale custom).
- Scelta font tra set controllato (leggibile e performante).

Implementazione consigliata:
- Sistema token design via CSS variables.
- Configurazione salvata su profilo utente server + cache locale.
- Fallback locale se offline.

Criteri di accettazione:
- Cambio tema immediato senza riavvio.
- Persistenza preferenze tra sessioni/dispositivi (dopo sync account).
- Nessun degrado accessibilita (contrasto minimo verificato).

## 5. Monetizzazione e licensing
## 5.1 Modello commerciale consigliato
Opzioni possibili:
- Abbonamento mensile/annuale (consigliato per IA e costi ricorrenti).
- Acquisto una tantum + pacchetto IA limitato (meno flessibile).
- Freemium con limiti + upgrade Premium (consigliato per conversione progressiva).

Scelta raccomandata:
- Freemium + Abbonamento Premium.
- Trial 30 giorni full.
- Post-trial: limite IA e funzioni avanzate ridotte.

## 5.2 Pagamenti su Google Play
- Implementazione tramite Google Play Billing Library.
- Tipi prodotto:
- Subscription (mensile/annuale)
- In-app one-time (se previsto)

Validazione acquisti (fortemente consigliata):
- Verifica token acquisto lato server tramite Google Play Developer API.
- Aggiornamento stato licenza utente in backend.

## 6. Requisiti legali/compliance minimi
- Privacy Policy pubblica (URL obbligatorio su Play Console).
- Termini d'uso (consigliato fortemente).
- Data Safety form compilato in Play Console.
- Gestione consenso marketing/news separata dal consenso necessario al servizio.
- Compliance GDPR: diritto cancellazione account e dati.

## 6.1 Puntualizzazioni critiche Play (da non saltare)
### A) Naming e metadata app
- Titolo Play entro 30 caratteri, leggibile e senza keyword stuffing.
- Coerenza naming tra Play Console, schermate app e documentazione legale.
- Evitare formattazioni ambigue (es. maiuscole interne casuali) nel titolo pubblico.

### B) Uso IA e chiave Gemini gestita dall'utente
- Obbligatoria disclosure chiara in app: i prompt utente vengono inviati a Google AI per elaborazione.
- Obbligatoria coerenza con Privacy Policy e Data Safety (stesso perimetro dati dichiarato).
- La guida utente API key da sola NON basta: serve base legale/documentale pubblica (privacy + termini).

### C) Minimo tecnico di sicurezza (target pre-produzione)
- Non inviare API key in query string URL quando possibile; preferire header dedicato.
- Evitare logging esplicito della chiave in console/app/backend.
- Fornire all'utente percorso semplice per sostituzione/revoca chiave compromessa.
- Valutare storage sicuro del segreto su device (Keystore/Keychain) come hardening consigliato.

### D) Cosa deve essere esplicitato all'utente finale
- Che la chiave e personale e sotto responsabilita dell'utente.
- Che la chiave non va condivisa e va revocata se compromessa.
- Quali dati vengono inviati al provider IA e per quale finalita.
- Dove leggere privacy policy e termini aggiornati.

## 7. Roadmap pratica (step-by-step)
## Fase 0 - Fondazione (1-2 settimane)
- Definizione requisiti business finali.
- Disegno schema database utenti/licenze.
- Setup backend base su dominio.
- Setup ambienti: dev, staging, production.

Deliverable:
- API base online (health, register, login, me).
- Documento schema dati.

## Fase 1 - Auth in App (1-2 settimane)
- Onboarding registrazione/login.
- Gestione token e sessione.
- Schermata account base.

Deliverable:
- Flusso auth completo su device Android.

## Fase 2 - Trial e licensing (1-2 settimane)
- Endpoint licenza/trial.
- Regole di gating funzionalita in app.
- Contatori IA giornalieri lato server.

Deliverable:
- Trial 30 giorni e downgrade attivi.

## Fase 3 - Personalizzazione UI avanzata (1 settimana)
- Theme engine (chiaro/scuro/auto).
- Palette e font configurabili.
- Persistenza su account.

Deliverable:
- Pannello tema completo e stabile.

## Fase 4 - Billing Google Play (1-2 settimane)
- Integrazione Billing.
- Verifica server-side acquisti.
- Aggiornamento licenza in tempo reale.

Deliverable:
- Upgrade Premium funzionante in track interna Play.

## Fase 5 - Hardening e release (1 settimana)
- QA regressione completo.
- Privacy/Data Safety/Store listing.
- Rilascio Closed Testing > Open Testing > Production.

Deliverable:
- Prima release Major 2 in Play Store.

## 8. Percorso Google Play end-to-end
## 8.1 Preparazione tecnica
- Verifica `applicationId` definitivo.
- Versioning semantico e code incrementale.
- Firma release (keystore) + Play App Signing.

## 8.2 Build release
Comandi tipici Android:
- Build bundle: `./gradlew bundleRelease`
- Output AAB: `android/app/build/outputs/bundle/release/app-release.aab`

Nota:
- Per test locale resta utile `installDebug` via ADB.
- Per pubblicazione Play si carica AAB in Play Console.

## 8.3 Play Console
- Creazione app.
- Compilazione Store Listing (titolo, descrizione, screenshot, icona, feature graphic).
- Privacy policy URL.
- Data Safety.
- Content rating.
- Target audience.
- Sezione Monetizzazione (subscription/in-app product).
- Track di test interno/chiuso.

### 8.3.1 Gate operativi "momento opportuno"
Questi checkpoint sono bloccanti prima di avanzare al gate successivo.

Gate A - Durante registrazione Play Console (adesso):
- Confermare naming definitivo app e coerenza branding.
- Raccogliere ID app Play, package name finale, account owner e permessi team.

Gate B - Prima del Closed Testing:
- Pubblicare URL HTTPS raggiungibili di `privacy.html` e `termini.html`.
- Allineare Data Safety al flusso reale IA + auth + analytics (se presenti).
- Verificare copy in-app su API key e disclosure invio dati a provider IA.

Gate C - Prima della Production:
- Verifica finale legale/compliance su store listing, privacy, termini, data safety.
- Verifica tecnica sicurezza chiave API (no query string/log sensibili, percorso revoca chiaro).
- QA policy pass: nessuna discrepanza tra comportamento reale app e dichiarazioni Play.

## 8.4 Strategia rilascio consigliata
1. Internal testing (team ristretto).
2. Closed testing (gruppo utenti pilota).
3. Open testing (opzionale).
4. Production con rollout progressivo (es. 10% > 25% > 100%).

## 9. Uso del tuo dominio web
Il dominio inutilizzato e un vantaggio strategico. Uso consigliato:
- API backend (auth/licensing/billing validation).
- Pagine legali pubbliche: privacy policy, termini.
- Pannello admin interno (gestione utenti/licenze, supporto).
- Eventuale area marketing/news.

Infrastruttura minima consigliata:
- Reverse proxy (Nginx/Caddy).
- DB PostgreSQL con backup automatici.
- Monitoring base (uptime + error logging).
- Certificati TLS auto-rinnovo.

## 9.1 Attivita di dettaglio per pubblicazione su sito WEB Aruba

Checklist operativa strutturata a timeline. Ogni voce va spuntata in ordine.
T = giorno previsto go-live.

Nota progetto corrente: su Aruba l'API e pubblicata su path `https://www.sobrino.it/api` e non su sottodominio dedicato, quindi tutte le URL `https://api.tuodominio.it/...` vanno intese come `https://www.sobrino.it/api/...`.

Stato reale al 2026-03-12:
- Backend pubblico raggiungibile e validato (`/health`, `register`, `login`, `me`, `license/status`).
- App Android collegata al backend Aruba e login riuscito da device.
- HTTPS Aruba attivo e base URL app aggiornata a `https://www.sobrino.it/api`.
- Recupero password MVP implementato; resta da completare la validazione recapito email reale su Aruba con `postmaster@sobrino.it`.
- Hardening produzione chiuso sul perimetro web/API: protezione `.env` verificata e CORS restrittivo attivo in produzione.

---

### T-7 — Preparazione infrastruttura e database

#### DNS e hosting
- [ ] Verificare che i DNS autorevoli siano gestiti dal pannello Aruba (o delegarli ad Aruba se gestiti altrove).
- [ ] Creare/verificare sottodominio `api.tuodominio.it` nel pannello Aruba (Hosting > Sottodomini).
- [ ] Creare Record `A` per `api` puntato all'indirizzo IP dell'hosting Aruba.
- [ ] Creare/verificare Record `A` (o CNAME `www`) per `www.tuodominio.it`.
- [ ] Configurare redirect HTTP→HTTPS su entrambi i sottodomini.
- [ ] Attivare certificato SSL gratuito Let's Encrypt dal pannello Aruba per `www` e `api` (se non gia attivo).
- [ ] Attendere propagazione DNS (max 24-48h, verificare con `nslookup api.tuodominio.it`).

#### Database MySQL Aruba
- [ ] Accedere a phpMyAdmin dal pannello Aruba.
- [ ] Creare database dedicato per LiSA (es. `SqlXXXX_lisa` o usare quello gia assegnato).
- [ ] Annotare: host, nome DB, utente, password (serviranno nel `.env`).
- [ ] Eseguire lo script `services/auth-php-aruba/schema.mysql8.sql` nel database (Import in phpMyAdmin).
- [ ] Verificare creazione tabelle: `auth_users`, `auth_refresh_tokens`, `auth_rate_limits`, `auth_audit_log`, `app_config`.

---

### T-3 — Deploy file backend API

#### Struttura cartelle su hosting
- [ ] Connettersi all'hosting via FTP/SFTP (credenziali dal pannello Aruba).
- [ ] Navigare nella document root del sottodominio `api` (tipicamente `api.tuodominio.it/`).
- [ ] Caricare il contenuto di `services/auth-php-aruba/public/` nella root del sottodominio:
  - `index.php`
  - `.htaccess`
- [ ] Creare la cartella `src/` **adiacente** alla document root (fuori da public), non raggiungibile via web.
- [ ] Caricare `services/auth-php-aruba/src/bootstrap.php` e `src/core.php` nella cartella `src/`.

Struttura attesa su server:
```
/api/                       ← document root sottodominio api
    index.php
    .htaccess
    .env                    ← DA CREARE subito dopo
/src/
    bootstrap.php
    core.php
```

#### Configurazione .env
- [ ] Creare il file `.env` nella root del sottodominio `api` (accanto a `index.php`).
- [ ] Copiare il contenuto di `services/auth-php-aruba/.env.example` e compilare:

```ini
APP_ENV=production
APP_DEBUG=false
APP_URL=https://api.tuodominio.it

DB_HOST=localhost          # su Aruba di solito e localhost
DB_PORT=3306
DB_NAME=SqlXXXX_lisa       # nome DB creato in phpMyAdmin
DB_USER=SqlXXXX_lisa       # utente DB (visibile nel pannello Aruba)
DB_PASS=PASSWORD_REALE_DB
DB_CHARSET=utf8mb4

JWT_SECRET=<stringa_casuale_64_caratteri>   # generare ora, vedi nota
ACCESS_TOKEN_TTL_MIN=15
ACCESS_TOKEN_REMEMBER_TTL_MIN=43200
REFRESH_TOKEN_TTL_DAYS=30

CORS_ORIGIN=*              # temporaneo per smoke test
TRIAL_DAYS=30
AI_DAILY_LIMIT_AFTER_TRIAL=5
```

Nota JWT_SECRET: generare con PowerShell:
```powershell
-join ((65..90) + (97..122) + (48..57) | Get-Random -Count 64 | ForEach-Object {[char]$_})
```

- [ ] Verificare che `.env` NON sia raggiungibile via browser (`https://api.tuodominio.it/.env` deve restituire 403/404).
  - Se raggiungibile aggiungere in `.htaccess`:
    ```apache
    <Files ".env">
        Order allow,deny
        Deny from all
    </Files>
    ```

#### Verifica rewrite Apache
- [ ] Verificare che `mod_rewrite` sia attivo su Aruba (di default lo e per hosting condiviso).
- [ ] Aprire `https://api.tuodominio.it/health` nel browser: deve rispondere `{"ok":true,"service":"lisa-auth-php"}`.

---

### T-1 — Smoke test completo e allineamento app

#### Smoke test API via curl (o Postman/browser)
- [ ] `GET https://api.tuodominio.it/health` → `{"ok":true}`.
- [ ] `POST https://api.tuodominio.it/auth/register` con body `{"email":"test@test.it","password":"TestPass1"}` → HTTP 201.
- [ ] `POST https://api.tuodominio.it/auth/login` con stesse credenziali → `accessToken` e `refreshToken` presenti.
- [ ] `GET https://api.tuodominio.it/auth/me` con header `Authorization: Bearer <token>` → dati utente + licenza.
- [ ] `GET https://api.tuodominio.it/license/status` con token → stato trial attivo.
- [ ] Tentare login con password errata → HTTP 401.
- [ ] Tentare endpoint con token finto → HTTP 401.

#### Allineamento app LiSA → endpoint Aruba
- [ ] In `src/runtime-app.jsx` aggiornare `window.lisaAuthConfig.apiBase` a `https://api.tuodominio.it`.
- [ ] Eseguire `npm run build:js` senza errori.
- [ ] Eseguire `npx cap sync android`.
- [ ] Installare APK debug su device e testare ciclo completo: registrazione → login → stato trial.

#### Contenuti sito pubblico (www)
- [ ] Caricare su `www.tuodominio.it` almeno:
  - `index.html` con descrizione LiSA e link supporto.
  - `privacy.html` con Privacy Policy.
  - `termini.html` con Termini e condizioni.
- [ ] Verificare URL stabili e raggiungibili via HTTPS (annotare URL per Play Console).

---

### T=0 — Go-live

- [ ] Congelare modifiche non essenziali dalle 24h precedenti.
- [ ] Eseguire export backup database MySQL da phpMyAdmin.
- [ ] Fare backup locale dei file su hosting (FTP download).
- [ ] Restringere CORS in `.env`:
  ```ini
  CORS_ORIGIN=https://www.tuodominio.it,capacitor://localhost,http://localhost
  ```
- [ ] Ricaricare `.env` sul server (sovrascrivere).
- [ ] Verificare `GET /health` ancora OK dopo cambio CORS.
- [ ] Pubblicare build app aggiornata su device (se release interna Play).

---

### T+1 — Monitoraggio e hardening post go-live

- [ ] Controllare log errori PHP su Aruba (pannello > Log / Error log).
- [ ] Verificare assenza errori 500 negli endpoint principali.
- [x] Eliminare eventuale utente di test creato durante smoke test (`DELETE` via phpMyAdmin > tabella `auth_users` oppure script `services/auth-php-aruba/cleanup_test_users.sql`).
- [ ] Impostare reminder rinnovo certificato SSL (Aruba auto-rinnova Let's Encrypt, ma verificare la data).
- [x] Documentare credenziali e JWT_SECRET in gestore password sicuro (non in repository).

---

### Checklist finale "Pronto per pubblicare su Aruba"

| # | Voce | Stato |
|---|------|-------|
| 1 | DNS `www` e `api` propagati e risolti | [ ] |
| 2 | HTTPS valido e certificato attivo su host pubblico | [x] |
| 3 | Tabelle DB create e verificate in phpMyAdmin | [x] |
| 4 | File `public/` e `src/` caricati nella struttura corretta | [x] |
| 5 | `.env` compilato e NON raggiungibile via browser | [x] |
| 6 | `GET /health` risponde 200 da URL pubblico | [x] |
| 7 | Smoke test registrazione/login/me/license OK | [x] |
| 8 | App punta a `https://www.sobrino.it/api` e build OK | [x] |
| 9 | Pagine legali pubblicate con URL stabili | [ ] |
| 10 | CORS ristretto agli origin effettivi in produzione | [x] |
| 11 | Backup DB e file pre-release eseguiti | [x] |
| 12 | JWT_SECRET salvato in gestore password, non nel repo | [x] |

## 10. Rischi principali e mitigazioni
- Rischio: bypass limiti trial lato client.
- Mitigazione: enforcement licenza lato server.

- Rischio: contestazioni su pagamenti/stato premium.
- Mitigazione: validazione token Play lato server + log transazioni.

- Rischio: regressioni su app monolitica (`runtime-app.jsx`).
- Mitigazione: refactor incrementale a moduli e test regressione per milestone.

## 11. Template richieste step-by-step (da inviare in chat)
Usa questo formato per ogni step operativo:

- Obiettivo step:
- File coinvolti:
- Vincoli (no regressioni / UI invariata / compatibilita Android):
- Criteri di accettazione misurabili:
- Comando test richiesto:
- Output atteso:

Esempio:
- Obiettivo step: introdurre schermata registrazione al primo avvio.
- File coinvolti: `src/runtime-app.jsx`, `www/index.html`.
- Vincoli: non toccare logica lista spesa esistente.
- Criteri di accettazione: registrazione valida salva sessione e apre home.
- Comando test richiesto: `npm run build:js`.
- Output atteso: build ok + schermata onboarding visibile su installazione pulita.

## 12. Prossimo step consigliato subito
Step 1 consigliato: definire e implementare solo il backend Auth MVP (register/login/me) e collegarlo all'app con feature flag, senza ancora attivare billing.

Motivo:
- Riduce rischio.
- Sblocca trial/licensing in modo ordinato.
- Consente test reali su account prima della monetizzazione.
