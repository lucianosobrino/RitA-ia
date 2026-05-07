# Patch PHP pronta per plan_status

Obiettivo:
- far uscire `plan_status` negli endpoint:
  - `POST /auth/login`
  - `GET /auth/me`
  - `GET /license/status`
- mantenere compatibilita con il client attuale e con il nuovo contratto.
- evitare che il backend continui a serializzare solo `tier=free` + `trialEndsAt` ignorando il piano reale.

Questa patch assume:
- tabella `auth_users`
- colonne:
  - `id`
  - `email`
  - `status`
  - `plan_status`
  - `plan_code`
  - `trial_start_at`
  - `trial_end_at`
  - `ai_daily_limit`
  - `ai_used_today`
  - `ai_used_day`
  - `created_at`
  - `updated_at`

## 1. Funzioni helper da aggiungere

Aggiungi queste funzioni nel file dove costruisci il payload auth/licenza oppure in un helper condiviso.

```php
<?php

function lisa_now_utc(): DateTimeImmutable {
    return new DateTimeImmutable('now', new DateTimeZone('UTC'));
}

function lisa_parse_nullable_datetime($value): ?DateTimeImmutable {
    if ($value === null) {
        return null;
    }

    $raw = trim((string) $value);
    if ($raw === '') {
        return null;
    }

    try {
        return new DateTimeImmutable($raw, new DateTimeZone('UTC'));
    } catch (Throwable $e) {
        return null;
    }
}

function lisa_normalize_plan_status(array $user): string {
    $rawPlanStatus = strtolower(trim((string) ($user['plan_status'] ?? '')));
    $trialEndAt = lisa_parse_nullable_datetime($user['trial_end_at'] ?? null);
    $now = lisa_now_utc();

    if ($rawPlanStatus === 'active') {
        return 'active';
    }

    if ($rawPlanStatus === 'trial') {
        if ($trialEndAt instanceof DateTimeImmutable && $trialEndAt <= $now) {
            return 'expired';
        }
        return 'trial';
    }

    if ($rawPlanStatus === 'expired') {
        return 'expired';
    }

    if ($trialEndAt instanceof DateTimeImmutable) {
        return $trialEndAt > $now ? 'trial' : 'expired';
    }

    return 'none';
}

function lisa_sync_plan_status(PDO $pdo, array $user): array {
    $resolved = lisa_normalize_plan_status($user);
    $current = strtolower(trim((string) ($user['plan_status'] ?? '')));

    if ($current !== $resolved) {
        $stmt = $pdo->prepare('UPDATE auth_users SET plan_status = :plan_status, updated_at = NOW() WHERE id = :id');
        $stmt->execute([
            ':plan_status' => $resolved,
            ':id' => $user['id'],
        ]);
        $user['plan_status'] = $resolved;
        $user['updated_at'] = gmdate('Y-m-d H:i:s');
    }

    return $user;
}

function lisa_reset_ai_counter_if_needed(PDO $pdo, array $user): array {
    $today = (new DateTimeImmutable('today', new DateTimeZone('UTC')))->format('Y-m-d');
    $storedDay = trim((string) ($user['ai_used_day'] ?? ''));

    if ($storedDay !== $today) {
        $stmt = $pdo->prepare('UPDATE auth_users SET ai_used_today = 0, ai_used_day = :day, updated_at = NOW() WHERE id = :id');
        $stmt->execute([
            ':day' => $today,
            ':id' => $user['id'],
        ]);
        $user['ai_used_today'] = 0;
        $user['ai_used_day'] = $today;
        $user['updated_at'] = gmdate('Y-m-d H:i:s');
    }

    return $user;
}

function lisa_build_license_payload(array $user): array {
    $planStatus = lisa_normalize_plan_status($user);
    $trialStartAt = isset($user['trial_start_at']) ? (string) $user['trial_start_at'] : null;
    $trialEndAt = isset($user['trial_end_at']) ? (string) $user['trial_end_at'] : null;
    $aiDailyLimit = max(0, (int) ($user['ai_daily_limit'] ?? 0));
    $aiUsedToday = max(0, (int) ($user['ai_used_today'] ?? 0));
    $aiRemainingToday = max(0, $aiDailyLimit - $aiUsedToday);

    $legacyTier = 'free';
    if ($planStatus === 'active') {
        $legacyTier = 'premium';
    } elseif ($planStatus === 'trial') {
        $legacyTier = 'trial';
    }

    return [
        'plan_status' => $planStatus,
        'planStatus' => $planStatus,
        'plan_code' => (string) ($user['plan_code'] ?? ''),
        'trial_start_at' => $trialStartAt,
        'trial_end_at' => $trialEndAt,
        'ai_daily_limit' => $aiDailyLimit,
        'ai_used_today' => $aiUsedToday,
        'ai_used_day' => (string) ($user['ai_used_day'] ?? ''),

        // Alias legacy/camelCase per compatibilita frontend attuale
        'tier' => $legacyTier,
        'trialStartedAt' => $trialStartAt,
        'trialEndsAt' => $trialEndAt,
        'trialActive' => $planStatus === 'trial',
        'aiDailyLimitAfterTrial' => $aiDailyLimit,
        'aiUsedToday' => $aiUsedToday,
        'aiRemainingToday' => $aiRemainingToday,
        'serverTime' => gmdate('c'),
    ];
}

function lisa_build_user_payload(array $user): array {
    return [
        'id' => (string) $user['id'],
        'email' => (string) $user['email'],
        'status' => (string) ($user['status'] ?? ''),
        'plan_status' => (string) ($user['plan_status'] ?? ''),
        'planStatus' => (string) ($user['plan_status'] ?? ''),
        'plan_code' => (string) ($user['plan_code'] ?? ''),
        'trial_start_at' => isset($user['trial_start_at']) ? (string) $user['trial_start_at'] : null,
        'trial_end_at' => isset($user['trial_end_at']) ? (string) $user['trial_end_at'] : null,
        'createdAt' => isset($user['created_at']) ? gmdate('c', strtotime((string) $user['created_at'])) : null,
        'updatedAt' => isset($user['updated_at']) ? gmdate('c', strtotime((string) $user['updated_at'])) : null,
        'trialStartedAt' => isset($user['trial_start_at']) ? (string) $user['trial_start_at'] : null,
    ];
}
```

## 2. Query utente: includere i campi mancanti

Ovunque stai caricando l'utente autenticato, la SELECT deve includere questi campi.

```php
$stmt = $pdo->prepare('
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
    WHERE id = :id
    LIMIT 1
');
$stmt->execute([':id' => $userId]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);
```

Se fai login per email:

```php
$stmt = $pdo->prepare('
    SELECT
        id,
        email,
        password_hash,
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
    WHERE email = :email
    LIMIT 1
');
$stmt->execute([':email' => $email]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);
```

## 3. Patch endpoint POST /auth/login

Dopo aver verificato password e creato i token, aggiungi:

```php
$user = lisa_reset_ai_counter_if_needed($pdo, $user);
$user = lisa_sync_plan_status($pdo, $user);

$response = [
    'user' => lisa_build_user_payload($user),
    'license' => lisa_build_license_payload($user),
    'accessToken' => $accessToken,
    'refreshToken' => $refreshToken,
];

header('Content-Type: application/json; charset=utf-8');
echo json_encode($response, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
exit;
```

## 4. Patch endpoint GET /auth/me

Nel punto in cui hai gia identificato l'utente dal token:

```php
$user = lisa_reset_ai_counter_if_needed($pdo, $user);
$user = lisa_sync_plan_status($pdo, $user);

$response = [
    'user' => lisa_build_user_payload($user),
    'license' => lisa_build_license_payload($user),
];

header('Content-Type: application/json; charset=utf-8');
echo json_encode($response, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
exit;
```

## 5. Patch endpoint GET /license/status

Questo endpoint deve leggere lo stesso utente autenticato e usare la stessa pipeline.

```php
$user = lisa_reset_ai_counter_if_needed($pdo, $user);
$user = lisa_sync_plan_status($pdo, $user);

$response = [
    'license' => lisa_build_license_payload($user),
];

header('Content-Type: application/json; charset=utf-8');
echo json_encode($response, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
exit;
```

## 6. Patch endpoint POST /license/consume

Se vuoi bloccare IA quando il piano e scaduto:

```php
$user = lisa_reset_ai_counter_if_needed($pdo, $user);
$user = lisa_sync_plan_status($pdo, $user);

$planStatus = lisa_normalize_plan_status($user);
if ($planStatus === 'expired') {
    http_response_code(403);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'error' => 'IA non disponibile: trial scaduto',
        'code' => 'LICENSE_EXPIRED',
        'license' => lisa_build_license_payload($user),
    ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}
```

## 7. Payload atteso dopo la patch

Per un utente attivo dovresti vedere qualcosa del genere:

```json
{
  "user": {
    "id": "5",
    "email": "test@sobrino.it",
    "status": "active",
    "plan_status": "active",
    "planStatus": "active",
    "plan_code": "reviewer"
  },
  "license": {
    "plan_status": "active",
    "planStatus": "active",
    "plan_code": "reviewer",
    "trial_start_at": null,
    "trial_end_at": null,
    "ai_daily_limit": 9999,
    "ai_used_today": 0,
    "ai_used_day": "2026-04-09",
    "tier": "premium",
    "trialStartedAt": null,
    "trialEndsAt": null,
    "trialActive": false,
    "aiDailyLimitAfterTrial": 9999,
    "aiUsedToday": 0,
    "aiRemainingToday": 9999
  }
}
```

## 8. Test rapido dopo deploy

1. eseguire login con `test@sobrino.it`
2. controllare `/auth/login`
3. controllare `/auth/me`
4. controllare `/license/status`

Tutti e tre devono esporre:
- `plan_status = active`
- `planStatus = active`

Se uno dei tre continua a restituire solo `tier=free` e `trialEndsAt`, allora quell'endpoint sta ancora usando codice legacy.
