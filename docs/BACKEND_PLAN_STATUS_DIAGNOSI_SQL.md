# Diagnosi SQL plan_status vs payload API

Obiettivo:
- verificare se il backend sta leggendo il record corretto dal DB;
- verificare se `plan_status` esiste davvero nella riga utente giusta;
- capire se il problema e nel DB oppure nel mapping/JSON degli endpoint.

Utente test suggerito:
- `test@sobrino.it`

## 1. Verifica struttura tabella

Eseguire in phpMyAdmin o MySQL:

```sql
SHOW COLUMNS FROM auth_users;
```

Controllare che esistano davvero queste colonne:
- `status`
- `plan_status`
- `trial_start_at`
- `trial_end_at`
- `plan_code`
- `ai_daily_limit`
- `ai_used_today`
- `ai_used_day`

Se `plan_status` non compare, il problema e a livello schema DB.

## 2. Verifica record reale dell'utente

```sql
SELECT
  id,
  email,
  status,
  plan_status,
  plan_code,
  trial_start_at,
  trial_end_at,
  ai_daily_limit,
  ai_used_today,
  ai_used_day,
  created_at,
  updated_at
FROM auth_users
WHERE email = 'test@sobrino.it';
```

Interpretazione:
- Se `plan_status = active` qui, il DB e coerente.
- Se qui vedi ancora `trial` o `expired`, il problema e nel dato salvato.

## 3. Verifica che non esistano record duplicati

```sql
SELECT id, email, created_at, updated_at
FROM auth_users
WHERE email = 'test@sobrino.it';
```

Atteso:
- una sola riga.

Se trovi piu righe, il backend potrebbe autenticare un record e tu modificarne un altro.

## 4. Verifica allineamento con l'ID restituito dalle API

Le API stanno restituendo `user.id = 5`.
Controlla che l'utente corretto sia davvero quello:

```sql
SELECT
  id,
  email,
  status,
  plan_status,
  plan_code,
  trial_start_at,
  trial_end_at,
  ai_daily_limit,
  ai_used_today,
  ai_used_day,
  created_at,
  updated_at
FROM auth_users
WHERE id = 5;
```

Se l'ID 5 non corrisponde al record che stai modificando, stai aggiornando l'utente sbagliato.

## 5. Query di controllo rapido sul caso attuale

Se vuoi forzare il caso review:

```sql
UPDATE auth_users
SET
  status = 'active',
  plan_status = 'active',
  plan_code = 'reviewer',
  trial_start_at = NULL,
  trial_end_at = NULL,
  ai_daily_limit = 9999,
  ai_used_today = 0,
  ai_used_day = CURRENT_DATE,
  updated_at = NOW()
WHERE email = 'test@sobrino.it';
```

Poi rileggi subito:

```sql
SELECT
  id,
  email,
  status,
  plan_status,
  plan_code,
  trial_start_at,
  trial_end_at,
  ai_daily_limit,
  ai_used_today,
  ai_used_day,
  updated_at
FROM auth_users
WHERE email = 'test@sobrino.it';
```

Atteso:
- `plan_status = active`
- `trial_start_at = NULL`
- `trial_end_at = NULL`

## 6. Test decisivo: DB vs API

Dopo l'UPDATE sopra:
1. fai login via app o API;
2. controlla le risposte di:
   - `/auth/login`
   - `/auth/me`
   - `/license/status`

Se il DB mostra `plan_status = active` ma le API continuano a restituire solo:
- `tier = free`
- `trialEndsAt = ...`
- `trialActive = false`

allora il problema NON e nel DB.
Il problema e nel backend che:
- non seleziona `plan_status` nella query; oppure
- lo seleziona ma non lo include nella risposta JSON; oppure
- costruisce l'oggetto `license` con logica legacy basata solo su `tier/trialEndsAt`.

## 7. Check utile per capire se il backend sovrascrive i dati

Esegui prima:

```sql
SELECT
  id,
  email,
  plan_status,
  trial_start_at,
  trial_end_at,
  updated_at
FROM auth_users
WHERE email = 'test@sobrino.it';
```

Poi fai login da app.
Poi riesegui la stessa SELECT.

Se dopo il login:
- `plan_status` cambia da `active` a `expired` o `trial`,
allora il backend sta ricalcolando e persiste uno stato diverso dal DB manuale.

## 8. Conclusione pratica

Esiti possibili:

### Caso A
- DB: `plan_status = active`
- API: non lo restituiscono

Conclusione:
- query DB giusta;
- serializzazione/licensing legacy lato backend da correggere.

### Caso B
- DB: `plan_status` non e `active`

Conclusione:
- il dato sul server non e stato aggiornato davvero o e stato sovrascritto.

### Caso C
- DB: `plan_status = active`
- dopo login torna `expired`

Conclusione:
- il backend ha una logica automatica che ricalcola male lo stato e persiste il valore sbagliato.

## 9. Punto chiave gia verificato in app

Nel client LiSA il problema attuale non e piu il parsing UI.
La diagnosi API fatta durante questa sessione mostra che il backend non sta esponendo `plan_status` nei payload attuali.

Quindi la query piu importante da fare adesso e questa:

```sql
SELECT
  id,
  email,
  status,
  plan_status,
  trial_start_at,
  trial_end_at,
  plan_code,
  ai_daily_limit,
  ai_used_today,
  ai_used_day,
  updated_at
FROM auth_users
WHERE email = 'test@sobrino.it';
```
