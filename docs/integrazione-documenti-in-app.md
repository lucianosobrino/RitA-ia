# Integrazione documenti nel sito e nell app (LiSA)

Ultimo aggiornamento: 2026-04-08

## A) Pubblicazione sul sito personale
1. Carica questi file nella root o in una cartella pubblica del tuo dominio:
   - privacy-policy-lisa.html
   - camera-permission-notice-lisa.html
2. Verifica che siano raggiungibili via HTTPS:
   - https://www.sobrino.it/LiSA/docs/privacy-policy-lisa.html
   - https://www.sobrino.it/LiSA/docs/camera-permission-notice-lisa.html
3. Copia l URL privacy policy in Play Console.

## B) Richiamo dall interno app
Puoi aggiungere in Impostazioni due voci:
- Privacy Policy
- Informativa Fotocamera

### Esempio semplice (web/capacitor)
```javascript
const PRIVACY_URL = 'https://www.sobrino.it/LiSA/docs/privacy-policy-lisa.html';
const CAMERA_NOTICE_URL = 'https://www.sobrino.it/LiSA/docs/camera-permission-notice-lisa.html';

function openPrivacyPolicy() {
  window.open(PRIVACY_URL, '_blank');
}

function openCameraNotice() {
  window.open(CAMERA_NOTICE_URL, '_blank');
}
```

## C) Best practice consigliate
1. Mantieni URL stabili (non cambiarli a ogni release).
2. Aggiorna data e versione policy a ogni modifica reale del trattamento dati.
3. Tieni coerenza tra:
   - manifest permessi Android,
   - policy pubblicata,
   - Data Safety su Play Console.
4. Aggiungi i link anche in una sezione "Informazioni legali" in app.

## D) Prominent disclosure in app (consigliato)
Prima della richiesta del permesso fotocamera, mostra una nota chiara:
- "LiSA usa la fotocamera solo per scansione scontrini e codici."
- Pulsanti: "Continua" / "Annulla"

Questo riduce il rischio di rifiuto in revisione Play.