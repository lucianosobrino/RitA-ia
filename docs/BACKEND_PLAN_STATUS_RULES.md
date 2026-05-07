# Regole backend plan_status (trial/active/expired)

Obiettivo:
- Se il trial e scaduto, il backend deve impostare plan_status = expired.
- Con plan_status = expired, l'app resta utilizzabile ma IA bloccata.
- Lo stato deve essere persistito a DB e restituito coerente in /auth/me e /license/status.

## 1) Regole di business

Ordine di priorita suggerito:
1. Se esiste un abbonamento valido, plan_status = active.
2. Se NON c'e abbonamento valido e trial_end_at e nel futuro, plan_status = trial.
3. Se NON c'e abbonamento valido e trial_end_at e passato (o uguale a now), plan_status = expired.
4. Se utente senza trial e senza abbonamento, plan_status = none.

Nota:
- Evitare stati ibridi (es. plan_status=active con trial_end_at passato ma senza abbonamento).
- La sorgente di verita deve essere plan_status; i campi trial restano informativi/storici.

## 2) Query SQL di allineamento iniziale

Eseguire una volta (backup prima):

```sql
-- A) trial scaduti -> expired
UPDATE auth_users
SET plan_status = 'expired'
WHERE plan_status IN ('trial', 'none', 'expired')
  AND trial_end_at IS NOT NULL
  AND trial_end_at <= NOW();

-- B) trial in corso -> trial
UPDATE auth_users
SET plan_status = 'trial'
WHERE plan_status IN ('trial', 'none', 'expired')
  AND trial_end_at IS NOT NULL
  AND trial_end_at > NOW();

-- C) senza trial e senza abbonamento -> none
UPDATE auth_users
SET plan_status = 'none'
WHERE (trial_end_at IS NULL)
  AND plan_status NOT IN ('active');
```

Se usi una tabella separata abbonamenti, la regola "active" deve essere calcolata da li.

## 3) Aggiornamento automatico a runtime (endpoint)

Applicare questa logica in entrambi gli endpoint:
- GET /auth/me
- GET /license/status

Pseudo-codice (PHP-like):

```php
function resolvePlanStatus(array $user, bool $hasPaidSubscription): string {
    $now = new DateTimeImmutable('now');
    $trialEnd = !empty($user['trial_end_at']) ? new DateTimeImmutable($user['trial_end_at']) : null;

    if ($hasPaidSubscription) {
        return 'active';
    }

    if ($trialEnd instanceof DateTimeImmutable) {
        if ($trialEnd > $now) {
            return 'trial';
        }
        return 'expired';
    }

    return 'none';
}

function recomputeAndPersistPlanStatus(PDO $pdo, array $user, bool $hasPaidSubscription): array {
    $resolved = resolvePlanStatus($user, $hasPaidSubscription);

    if (($user['plan_status'] ?? '') !== $resolved) {
        $stmt = $pdo->prepare("UPDATE auth_users SET plan_status = :status WHERE id = :id");
        $stmt->execute([
            ':status' => $resolved,
            ':id' => $user['id'],
        ]);
        $user['plan_status'] = $resolved;
    }

    return $user;
}
```

## 4) Payload API consigliato (coerente con app)

Restituire sempre questi campi nella license:

```json
{
  "license": {
    "plan_status": "active|trial|expired|none",
    "trial_start_at": "2026-04-01 10:00:00",
    "trial_end_at": "2026-05-01 10:00:00",
    "plan_code": "reviewer",
    "ai_daily_limit": 5,
    "ai_used_today": 0,
    "ai_used_day": "2026-04-08"
  }
}
```

Compatibilita utile lato client:
- puoi opzionalmente includere anche alias camelCase:
  - planStatus
  - trialEndsAt
  - aiUsedToday

## 5) Regola hard-lock IA su expired

Nel backend /license/consume:
1. ricalcola e persisti plan_status prima di consumare.
2. se plan_status = expired, rispondi 403.
3. non decrementare/consumare quota IA.

Esempio risposta:

```json
{
  "error": "IA non disponibile: trial scaduto",
  "code": "LICENSE_EXPIRED",
  "license": {
    "plan_status": "expired"
  }
}
```

## 6) Query rapida per account revisore Google

Per account demo con accesso pieno:

```sql
UPDATE auth_users
SET
  status = 'active',
  plan_status = 'active',
  plan_code = 'reviewer',
  ai_daily_limit = 9999,
  ai_used_today = 0,
  ai_used_day = CURRENT_DATE,
  trial_start_at = NULL,
  trial_end_at = NULL
WHERE email = 'test@miodominio.it';
```

## 7) Checklist test minima

1. Utente trial non scaduto -> /license/status ritorna plan_status=trial.
2. Utente trial scaduto -> /license/status ritorna plan_status=expired.
3. Utente expired -> /license/consume ritorna 403 LICENSE_EXPIRED.
4. Utente active -> /license/consume consentito.
5. /auth/me e /license/status devono restituire lo stesso plan_status nello stesso istante.
