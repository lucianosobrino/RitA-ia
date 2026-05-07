# Procedura build Android AAB (versione e sincronizzazione)

**Nota tecnica:**
Per compatibilità con Android/WebView, la richiesta di elenco backup ora usa il metodo POST invece di GET:
- Lato frontend: la fetch per /backup/list è una POST
- Lato backend: l'endpoint /backup/list accetta sia GET che POST
Questa modifica risolve problemi di fetch su device dove la GET con Authorization non veniva accettata.

1. **Aggiorna manualmente la versione**
   - www/versione.txt → es: 26041601
   - android/app/build.gradle → versionCode 26041601, versionName "26041601"
   - www/index.html → window.__LISA_VERSION_DEFAULT = '26041601'

2. **Build web e sincronizzazione versione**
   ```
   npm run build
   ```

3. **Sincronizza Capacitor con Android**
   ```
   npx cap sync android
   ```

4. **Pulisci la build precedente**
   ```
   cd android
   ./gradlew clean
   ```

5. **Genera il bundle AAB**
   ```
   ./gradlew bundleRelease
   ```

6. **Verifica il file generato**
   ```
   Get-ChildItem -Path .\app\build\outputs\bundle\release\*.aab
   ```

> Segui sempre questi passaggi nell'ordine per evitare problemi di versione o cache.
