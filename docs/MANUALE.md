
# Manuale Utente LiSA

## Indice dei contenuti

- [Introduzione](#introduzione)
- [Panoramica dell’interfaccia](#panoramica-dellinterfaccia)
- [Guida alla configurazione](#guida-alla-configurazione)
- [Guida alle Funzionalità](#guida-alle-funzionalità)
	- [Gestione Lista Spesa](#gestione-lista-spesa)
	- [Gestione Ricette](#gestione-ricette)
	- [Gestione Negozi e Carte Fedeltà](#gestione-negozi-e-carte-fedeltà)
	- [Gestione Scontrini e Prezzi](#gestione-scontrini-e-prezzi)
	- [Autenticazione e Licenze](#autenticazione-e-licenze)
	- [Impostazioni e Backup](#impostazioni-e-backup)
	- [Diagnostica AI](#diagnostica-ai)
- [Sezione Segnaposti Immagini](#sezione-segnaposti-immagini)
- [Appendice Tecnica](#appendice-tecnica)

---


## Introduzione

**LiSA** è un’applicazione avanzata per la gestione della spesa, delle ricette, dei negozi e delle carte fedeltà, con funzioni di intelligenza artificiale per l’analisi di scontrini, prezzi e suggerimenti. LiSA integra un frontend React moderno, un backend mobile tramite Capacitor e una serie di utility per l’utente finale e per la diagnostica. L’obiettivo è semplificare la vita quotidiana, ottimizzare la spesa e offrire strumenti di analisi economica e organizzativa.

---

## Panoramica dell’interfaccia

L’interfaccia principale di LiSA è progettata per essere intuitiva e funzionale, con una chiara suddivisione degli elementi grafici:

### Header (Barra superiore)

- Mostra il logo LiSA e il nome dell’applicazione.
- Include l’accesso rapido alle impostazioni, allo stato della licenza e al menu principale.
- Può contenere notifiche o indicatori di stato (es. connessione offline, aggiornamenti disponibili).

> [INSERIRE SCREENSHOT: Header principale]

### Menu principale

- Accessibile tramite icona nell’header o swipe laterale.
- Permette di navigare tra le sezioni principali: Lista Spesa, Ricette, Negozi, Carte, Storico, Impostazioni, Diagnostica.
- Ogni voce del menu apre la relativa area di lavoro.

> [INSERIRE SCREENSHOT: Menu principale]

### Area di lavoro centrale

- Occupa la parte principale dello schermo.
- Visualizza la lista spesa, le ricette, i dettagli dei negozi o altre funzionalità a seconda della sezione selezionata.
- Supporta drag&drop, filtri, ordinamenti e azioni rapide sugli elementi.

> [INSERIRE SCREENSHOT: Area di lavoro centrale]

### Input text in basso

- Presente nella schermata della lista spesa e in altre aree dove è necessario inserire dati.
- Permette di aggiungere rapidamente prodotti, note o ingredienti.
- Supporta suggerimenti automatici e inserimento tramite voce (se abilitato).

> [INSERIRE SCREENSHOT: Input text in basso]

Questa struttura garantisce un’esperienza d’uso fluida e immediata, facilitando l’accesso a tutte le funzionalità principali di LiSA.

---


## Guida alla configurazione

LiSA non richiede una installazione tecnica: l’applicazione è destinata a dispositivi Android e va scaricata direttamente dal Google Play Store o dal sito ufficiale.

### Primo avvio e registrazione utente

1. **Scarica e installa LiSA** dal Google Play Store o dal sito ufficiale.
2. **Avvia l’applicazione** sul tuo dispositivo Android.
3. **Registrazione utente**:
	- Alla prima apertura, ti verrà richiesto di creare un account inserendo email e password.
	- Segui la procedura guidata per completare la registrazione e accedere alle funzionalità dell’app.
	- In caso di smarrimento password, è disponibile la funzione di recupero direttamente dalla schermata di login.

### Configurazione chiave Gemini (AI)

Alcune funzionalità avanzate di intelligenza artificiale (analisi scontrini, suggerimenti, ecc.) richiedono l’inserimento di una chiave API Gemini:

1. **Ottieni una chiave Gemini**:
	- Registrati sul sito ufficiale di Google Gemini e genera una chiave API personale.
2. **Inserisci la chiave in LiSA**:
	- Accedi alle impostazioni dell’app (menu → Impostazioni → Chiave AI).
	- Inserisci la chiave Gemini nell’apposito campo e salva.
	- Dopo aver inserito la chiave, le funzionalità AI saranno attive.

> [INSERIRE SCREENSHOT: Schermata inserimento chiave Gemini]

---

---

## Guida alle Funzionalità

### Gestione Lista Spesa

- **Aggiungi prodotti** tramite input rapido, suggerimenti IA o drag&drop.
- **Organizza per reparti**, spunta prodotti acquistati, visualizza cronologia.
- **Suggerimenti automatici**: l’IA propone prodotti ricorrenti o correlati.
- [INSERIRE SCREENSHOT: Aggiunta prodotto alla lista spesa]

### Gestione Ricette

- **Archivio ricette**: salva, modifica, elimina ricette.
- **Parsing ingredienti** tramite IA.
- **Aggiungi ingredienti alla lista spesa** con un click.
- [INSERIRE SCREENSHOT: Visualizzazione ricetta e aggiunta ingredienti]

### Gestione Negozi e Carte Fedeltà

- **Anagrafica negozi**: aggiungi, modifica, preferiti, barcode, logo.
- **Gestione carte fedeltà**: registra, visualizza, usa in cassa.
- **Scoring e merge negozi** per evitare duplicati.
- [INSERIRE SCREENSHOT: Gestione carte fedeltà]

### Gestione Scontrini e Prezzi

- **Acquisizione immagini**: scatta foto a scontrini o scaffali.
- **Analisi AI**: estrazione automatica di prodotti, prezzi, reparti, date, totale.
- **Storico prezzi**: confronta prezzi tra supermercati, visualizza trend.
- **Mappa prezzi**: confronto geografico, codifica colori best/mid/worst.
- [INSERIRE SCREENSHOT: Analisi scontrino e storico prezzi]

### Autenticazione e Licenze

- **Login/registrazione**: accesso sicuro, recupero password.
- **Gestione licenze**: gating funzionalità avanzate, backup cloud.
- [INSERIRE SCREENSHOT: Schermata login]


### Impostazioni e Backup

L’area Impostazioni di LiSA consente di personalizzare l’esperienza d’uso e di gestire la sicurezza dei dati. Di seguito le principali opzioni disponibili:

#### Tema, font e preferenze

- **Tema**: puoi scegliere tra modalità chiara, scura o automatica (adattamento in base al sistema operativo).
- **Font**: seleziona il carattere preferito per una migliore leggibilità.
- **Preferenze aggiuntive**: imposta la dimensione del testo, la lingua dell’interfaccia, le notifiche e altre opzioni di accessibilità.
- Per modificare queste impostazioni:
	1. Vai su Menu → Impostazioni.
	2. Seleziona la voce desiderata (Tema, Font, ecc.).
	3. Applica le modifiche: saranno attive immediatamente.

> [INSERIRE SCREENSHOT: Personalizzazione tema e font]

#### Gestione chiavi AI (Gemini)

- Accedi alla sezione “Chiave AI” nelle Impostazioni.
- Inserisci o aggiorna la chiave Gemini per abilitare le funzionalità di intelligenza artificiale.
- Puoi rimuovere o sostituire la chiave in qualsiasi momento.
- Dopo l’inserimento, verifica che le funzioni AI siano attive (es. analisi scontrini).

> [INSERIRE SCREENSHOT: Gestione chiave Gemini]

#### Backup e ripristino dati

- **Backup locale**: salva una copia dei tuoi dati direttamente sul dispositivo. Utile per ripristinare la situazione in caso di problemi o cambio telefono.
	1. Vai su Menu → Impostazioni → Backup.
	2. Seleziona “Crea backup locale” e attendi la conferma.
- **Backup cloud**: se abilitato, puoi sincronizzare i dati con il cloud per una maggiore sicurezza e per trasferire facilmente le informazioni su un nuovo dispositivo.
	1. Accedi con il tuo account cloud (se richiesto).
	2. Attiva la sincronizzazione automatica o esegui un backup manuale.
- **Ripristino dati**: puoi ripristinare un backup locale o cloud in qualsiasi momento.
	1. Vai su Menu → Impostazioni → Ripristino.
	2. Seleziona il file di backup desiderato e conferma l’operazione.
	3. Attendi il completamento: l’app si riavvierà con i dati recuperati.

> [INSERIRE SCREENSHOT: Backup e ripristino dati]

**Nota:** Si consiglia di eseguire backup regolari, soprattutto prima di aggiornare l’app o cambiare dispositivo.

---

### Diagnostica AI

- **Log attività IA**: quota, errori, fallback modelli.
- **Troubleshooting**: strumenti per analisi e supporto.
- [INSERIRE SCREENSHOT: Diagnostica AI]

---

## Sezione Segnaposti Immagini

- [INSERIRE SCREENSHOT: Aggiunta prodotto alla lista spesa]
- [INSERIRE SCREENSHOT: Visualizzazione ricetta e aggiunta ingredienti]
- [INSERIRE SCREENSHOT: Gestione carte fedeltà]
- [INSERIRE SCREENSHOT: Analisi scontrino e storico prezzi]
- [INSERIRE SCREENSHOT: Schermata login]
- [INSERIRE SCREENSHOT: Schermata impostazioni]
- [INSERIRE SCREENSHOT: Diagnostica AI]

---

## Appendice Tecnica

### Architettura

- **Frontend**: React (src/), componenti modulari, hook custom, gestione stato avanzata.
- **Backend mobile**: Capacitor (android/), bridge nativo, build Android.
- **Storage**: locale (browser/Capacitor Preferences), backup cloud opzionale.
- **AI**: integrazione API Gemini per analisi immagini e suggerimenti.
- **Utility**: script di supporto, moduli di normalizzazione dati, parsing, diagnostica.
- **Distribuzione**: build web (www/), build mobile (android/), asset statici (public/).

Per dettagli tecnici consultare:
- `docs/LiSA_documentazione_componenti.md`
- `docs/STRUTTURA_RUNTIME_APP.md`
- `docs/PIANO_OPERATIVO_MAJOR_2.md`

---

**Nota:** Aggiorna regolarmente il manuale e la documentazione tecnica a ogni nuova funzionalità o modifica rilevante.
