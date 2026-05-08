@echo off
REM Batch di pubblicazione LiSA-zencoder

REM 1. Build progetto
npm run build
IF %ERRORLEVEL% NEQ 0 (
  echo Errore in npm run build
  exit /b %ERRORLEVEL%
)

REM 2. Sincronizza versione embedded
npm run sync:embedded-version
IF %ERRORLEVEL% NEQ 0 (
  echo Errore in sync:embedded-version
  exit /b %ERRORLEVEL%
)

REM 3. Sincronizza Capacitor Android
npx cap sync android
IF %ERRORLEVEL% NEQ 0 (
  echo Errore in npx cap sync android
  exit /b %ERRORLEVEL%
)

REM 4. Vai in android e build APK
cd android
call gradlew.bat assembleDebug
IF %ERRORLEVEL% NEQ 0 (
  echo Errore in gradlew.bat assembleDebug
  cd ..
  exit /b %ERRORLEVEL%
)

REM 5. Installa APK su dispositivo collegato
call gradlew.bat installDebug
IF %ERRORLEVEL% NEQ 0 (
  echo Errore in gradlew.bat installDebug
  cd ..
  exit /b %ERRORLEVEL%
)

cd ..
echo Operazioni completate!
pause
