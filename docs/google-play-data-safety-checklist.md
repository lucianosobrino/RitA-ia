# Google Play - Checklist Data Safety e Privacy (LiSA)

Ultimo aggiornamento: 2026-04-08

## 1. URL privacy policy da inserire in Play Console
- URL pubblico HTTPS della privacy policy:
- https://www.sobrino.it/LiSA/docs/privacy-policy-lisa.html

## 2. Sezione Data safety (Play Console)
Compila in base al comportamento reale dell app.

### Permessi effettivi da verificare
- `android.permission.CAMERA`: scansione scontrini, codici a barre e QR richiesta dall utente.
- `android.permission.RECORD_AUDIO`: input vocale o dettato solo se l utente attiva la funzione.
- `android.permission.MODIFY_AUDIO_SETTINGS`: supporto tecnico alle funzioni audio/vocali.
- `android.permission.READ_MEDIA_IMAGES`: selezione immagini da galleria su Android recenti.
- `android.permission.READ_MEDIA_VISUAL_USER_SELECTED`: accesso limitato ai contenuti scelti dall utente.
- `android.permission.READ_EXTERNAL_STORAGE` con `maxSdkVersion=32`: compatibilita con Android 12 e precedenti per selezione immagini.
- `android.permission.ACCESS_COARSE_LOCATION` e `android.permission.ACCESS_FINE_LOCATION`: funzioni opzionali di posizione/negozi vicini.
- `android.permission.AICORE_SERVICE`: supporto tecnico per funzioni IA on-device su dispositivi compatibili.

### Permessi esclusi
- `android.permission.USE_BIOMETRIC`: rimosso dal manifest perche la biometria non e richiesta dalla release corrente.

### Domande tipiche da verificare
- L app raccoglie dati personali?
- L app condivide dati con terze parti?
- I dati sono cifrati in transito?
- L utente puo richiedere eliminazione dati?

## 3. Documenti da pubblicare sul sito
- https://www.sobrino.it/LiSA/docs/privacy-policy-lisa.html (obbligatorio)
- https://www.sobrino.it/LiSA/docs/camera-permission-notice-lisa.html (fortemente consigliato)

## 4. Verifica prima di invio release
1. URL privacy policy raggiungibile da browser anonimo.
2. Privacy policy coerente con fotocamera, microfono, immagini, posizione e funzioni IA on-device.
3. Data Safety compilato coerentemente con la policy e con i permessi del manifest.
4. Verificare che la release non dichiari permessi non usati, in particolare biometria.
5. Build firmata release caricata (`.aab`).

## 5. Nota importante
Questo file e una checklist operativa tecnica, non sostituisce consulenza legale.