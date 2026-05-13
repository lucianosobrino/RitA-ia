# LiSA – Regole di Sviluppo e Manutenzione

**Ultimo aggiornamento:** 09/05/2026

Questo file raccoglie le regole tecniche fondamentali da seguire per la manutenzione, l’evoluzione e il debug del progetto LiSA. Consultare sempre queste regole prima di apportare modifiche o patch, sia manualmente che tramite strumenti automatici o servizi esterni (es. ZenCode).

---

## 1. Principio di conservatività

- Intervenire solo su problemi puntuali e reali, evitando refactor o modifiche estese non richieste.
- Ogni patch deve essere mirata e limitata al modulo effettivamente coinvolto dal bug o dalla nuova esigenza.

## 2. Gestione di App.jsx

- Il file `App.jsx` deve rimanere leggero e facilmente manutenibile.
- È vietato aggiungere nuove logiche, funzioni o componenti direttamente in `App.jsx` se non strettamente necessario.
- Nuovi componenti, hook o utility devono essere sempre creati in file esterni dedicati (in `components/`, `hooks/`, `utils/` ecc.) e importati in `App.jsx` solo se indispensabile.
- In caso di crescita eccessiva di una logica già presente in `App.jsx`, procedere a refactoring spostando la logica in moduli esterni.

## 3. Patch e modifiche

- Ogni modifica deve essere documentata nel changelog e, se rilevante, aggiornata anche nella documentazione tecnica dei componenti.
- Prima di ogni patch, valutare l’impatto su altri moduli e testare le dipendenze.
- Evitare modifiche breaking o invasive senza motivazione e senza backup.

## 4. Compatibilità e sicurezza

- Mantenere la compatibilità con le versioni Android e browser target.
- Non introdurre dipendenze non necessarie o non documentate.
- Seguire sempre le policy di privacy, sicurezza e gestione dati già definite nei file di progetto.

## 5. Consultazione e aggiornamento regole

- Consultare sempre questo file all’avvio di una nuova sessione di lavoro o debug.
- Aggiornare il file ogni volta che viene introdotta una nuova regola operativa o una modifica rilevante al workflow di sviluppo.

---

**Nota:** Queste regole sono vincolanti sia per sviluppatori umani che per agenti automatici o servizi esterni (es. ZenCode).
