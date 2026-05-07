# Struttura Principale di runtime-app.jsx

## 1. Blocchi principali

- Funzioni globali e utility (debug, error handler, biometrici, traduzioni, autenticazione)
- Componenti principali:
  - SwipeToDeleteHistoryItem (componente swipe cronologia)
  - App (componente principale, contiene tutta la UI e la logica)

## 2. Stato e Funzioni Principali in App

- Stato UI e dati: lista prodotti, suggerimenti, cronologia, ricette, categorie, negozi, tessere, autenticazione, impostazioni, ecc.
- Stato per ogni modale (es: showRecipeEditTextarea, showArchivioRicetteModal, showProductManager, showStoreManager, showEconomicoModal, ecc.)
- Funzioni di gestione: suggerimenti, aggiunta prodotti, eliminazione, categorie, negozi/tessere, autenticazione, biometrici, apertura/chiusura modali, reset draft, caricamento dati, ecc.

## 3. Nidificazione principali blocchi JSX

- <App>
  - Header/Toolbar
  - Main Content
    - Lista della spesa (con categorie, prodotti, drag&drop, suggerimenti)
    - Sezione Ricette (modale, lista, editor)
    - Gestione Negozi e Carte (modale, lista, dettagli, barcode)
    - Gestione Economica/Scontrini (modale, flusso, storico, foto, analisi)
    - Cronologia (modale, swipe-to-delete)
    - Impostazioni (modale, API key, preferenze, tema, font, ecc.)
    - Changelog, Help, Splash, Toast, Error Modal (modali vari)
  - Modali (ognuna con overlay + contenuto centrato)
    - Ricette, Negozi, Economica, Impostazioni, Errori, ecc.

## 4. Esempio di nidificazione tipica di una modale

```jsx
{showEconomicoModal && (
  <div className="fixed ... z-[125] ...">
    {/* Overlay */}
    <div className="absolute inset-0 ..." onClick={...} />
    {/* Contenuto modale */}
    <div className="relative ... bg-white ...">
      {/* Titolo, tab, contenuti, pulsanti */}
      <div> ... </div>
    </div>
  </div>
)}
```

## 5. Esempio di blocco lista prodotti

```jsx
<div className="main-list-container">
  {/* Header */}
  {/* Lista categorie */}
  <div>
    {/* Per ogni categoria */}
    <div>
      {/* Per ogni prodotto */}
      <div> ... </div>
    </div>
  </div>
</div>
```

## 6. Funzioni principali

- Gestione prodotti: aggiunta, eliminazione, suggerimenti, drag&drop
- Gestione ricette: editor, IA, archivio, conferma ingredienti
- Gestione negozi/carte: aggiunta, modifica, barcode, foto, selezione
- Gestione economica/scontrini: foto, analisi, storico, workflow
- Autenticazione: login, register, recovery, biometria
- Impostazioni: API key, tema, font, preferenze
- Modali di sistema: errori, help, changelog, splash, toast

## 7. Schema riassuntivo (testuale)

- App
  - Header/Toolbar
  - Main Content
    - Lista prodotti (con categorie)
    - Ricette (modale)
    - Negozi/Carte (modale)
    - Economica/Scontrini (modale)
    - Cronologia (modale)
    - Impostazioni (modale)
    - Changelog/Help/Error/Splash (modali)
  - Modali (ognuna con overlay + contenuto centrato)
    - Ricette, Negozi, Economica, Impostazioni, Errori, ecc.

---

# Rappresentazione grafica (Mermaid)

```mermaid
graph TD
  App --> Header_Toolbar
  App --> Main_Content
  Main_Content --> Lista_Prodotti
  Main_Content --> Ricette_Modale
  Main_Content --> NegoziCarte_Modale
  Main_Content --> EconomicaScontrini_Modale
  Main_Content --> Cronologia_Modale
  Main_Content --> Impostazioni_Modale
  Main_Content --> Changelog_Help_Error_Splash_Modali
  App --> Modali
  Modali --> Ricette
  Modali --> Negozi
  Modali --> Economica
  Modali --> Impostazioni
  Modali --> Errori
```

---

Per dettagli o approfondimenti su una sezione/modale specifica, chiedi pure.