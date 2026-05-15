import React from 'react';
import { AUTH_MVP_CONFIG, isLicenseAccessAllowed } from '../../hooks/useAuth';

const AuthGate = ({
  authCheckingSession,
  mustAuthGate,
  appIsOnline,
  handleAuthSubmit,
  authMode,
  authIsPasswordRecovery,
  authRecoveryNeedsCode,
  licenseStatus,
  authEmail,
  setAuthEmail,
  authResetCode,
  setAuthResetCode,
  authPasswordVisible,
  authPassword,
  setAuthPassword,
  setAuthPasswordVisible,
  authRememberMe,
  setAuthRememberMe,
  authInfo,
  authError,
  authLoading,
  setAuthMode,
  setAuthError,
  setAuthInfo,
  resetAuthRecoveryState,
  setAuthResetPhase,
  handlePurchaseBasePlan,
  purchaseLoading
}) => {
  if (!AUTH_MVP_CONFIG.enabled || (!authCheckingSession && !mustAuthGate)) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[var(--z-modal-completion,5000000)] flex items-center justify-center p-6">
      <div className="bg-white rounded-[2rem] w-full max-w-sm p-6 shadow-2xl">
        {authCheckingSession ? (
          <div className="text-center py-8">
            <div className="text-slate-700 font-black uppercase text-sm">Verifica sessione...</div>
            {!appIsOnline && (
              <div className="mt-3 text-[11px] font-black text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                Nessuna connessione di rete: IA disattivata.
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleAuthSubmit} className="space-y-3">
            <h3 className="text-lg font-black uppercase italic text-slate-900 text-center">
              {authMode === "register"
                ? "Registrazione"
                : authIsPasswordRecovery
                  ? authRecoveryNeedsCode
                    ? "Nuova password"
                    : "Recupera password"
                  : "Accesso"}
            </h3>
            <p className="text-[11px] text-slate-500 font-bold text-center uppercase">
              {authIsPasswordRecovery
                ? authRecoveryNeedsCode
                  ? "Inserisci codice ricevuto e nuova password"
                  : "Ti inviamo un codice via email"
                : "Major 2 attiva: accedi per continuare"}
            </p>
            {!appIsOnline && (
              <div className="text-[11px] font-black text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-center uppercase">
                Nessuna connessione di rete: IA disattivata.
              </div>
            )}
            {!isLicenseAccessAllowed(licenseStatus) && (
              <div className="space-y-3">
                <p className="text-[11px] text-red-600 font-black text-center uppercase">
                  Trial scaduto: attiva l'abbonamento per continuare.
                </p>
                <button
                  type="button"
                  onClick={handlePurchaseBasePlan}
                  disabled={purchaseLoading}
                  className="w-full bg-emerald-600 text-white rounded-xl py-3 text-xs font-black uppercase tracking-wider shadow-lg active:scale-95 transition-all border-b-4 border-emerald-800"
                >
                  {purchaseLoading ? "Attendi..." : "⭐ Attiva Piano Base"}
                </button>
                <div className="h-px bg-slate-100 my-4" />
              </div>
            )}

            <div>
              <label htmlFor="auth_email" className="block text-[10px] font-black uppercase text-slate-600 mb-1">
                Email
              </label>
              <input
                id="auth_email"
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="nome@email.it"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold outline-none focus:border-blue-500"
                title="Email account"
                aria-label="Email account"
                autoComplete="email"
                required
              />
            </div>

            {authRecoveryNeedsCode && (
              <div>
                <label htmlFor="auth_reset_code" className="block text-[10px] font-black uppercase text-slate-600 mb-1">
                  Codice ricevuto
                </label>
                <input
                  id="auth_reset_code"
                  type="text"
                  value={authResetCode}
                  onChange={(e) => setAuthResetCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="123456"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold outline-none focus:border-blue-500 tracking-[0.35em] text-center"
                  title="Codice recupero password"
                  aria-label="Codice recupero password"
                  autoComplete="one-time-code"
                  inputMode="numeric"
                  required
                />
              </div>
            )}

            {(authMode !== "forgot" || authRecoveryNeedsCode) && (
              <div>
                <label htmlFor="auth_password" className="block text-[10px] font-black uppercase text-slate-600 mb-1">
                  {authRecoveryNeedsCode ? "Nuova password" : "Password"}
                </label>
                <div className="relative">
                  <input
                    id="auth_password"
                    type={authPasswordVisible ? "text" : "password"}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder={authRecoveryNeedsCode ? "Inserisci nuova password" : "Inserisci password"}
                    className="w-full border border-slate-200 rounded-xl px-3 pr-10 py-2 text-sm font-bold outline-none focus:border-blue-500"
                    title={authRecoveryNeedsCode ? "Nuova password account" : "Password account"}
                    aria-label={authRecoveryNeedsCode ? "Nuova password account" : "Password account"}
                    autoComplete="off"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setAuthPasswordVisible((prev) => !prev)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-700"
                    title={authPasswordVisible ? "Nascondi password" : "Mostra password"}
                    aria-label={authPasswordVisible ? "Nascondi password" : "Mostra password"}
                  >
                    {authPasswordVisible ? (
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
                {authRecoveryNeedsCode && (
                  <p className="mt-1 text-[10px] font-bold text-slate-500 uppercase">
                    Minimo 8 caratteri con maiuscola, minuscola e numero.
                  </p>
                )}
              </div>
            )}

            {authMode === "login" && (
              <label className="flex items-center gap-2 px-1 text-[11px] font-bold text-slate-600 select-none">
                <input
                  type="checkbox"
                  checked={authRememberMe}
                  onChange={(e) => setAuthRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300"
                />
                Rimani collegato
              </label>
            )}

            {authInfo && (
              <div className="text-[11px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                {authInfo}
              </div>
            )}

            {authError && (
              <div className="text-[11px] font-black text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {authError}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-blue-600 text-white rounded-xl py-3 text-xs font-black uppercase tracking-wider disabled:opacity-60"
              disabled={authLoading}
            >
              {authLoading
                ? "Attendi..."
                : authMode === "register"
                  ? "Registrati"
                  : authMode === "forgot"
                    ? authRecoveryNeedsCode
                      ? "Aggiorna password"
                      : "Invia codice"
                    : "Accedi"}
            </button>

            {authMode === "login" && (
              <button
                type="button"
                onClick={() => {
                  setAuthMode("forgot");
                  setAuthError("");
                  setAuthInfo("");
                  resetAuthRecoveryState();
                  setAuthPassword("");
                  setAuthPasswordVisible(false);
                }}
                className="w-full bg-amber-50 text-amber-800 rounded-xl py-2 text-xs font-black uppercase border border-amber-200"
              >
                Password dimenticata?
              </button>
            )}

            {authMode !== "forgot" ? (
              <button
                type="button"
                onClick={() => {
                  setAuthMode((prev) => (prev === "login" ? "register" : "login"));
                  setAuthError("");
                  setAuthInfo("");
                  resetAuthRecoveryState();
                  setAuthPassword("");
                  setAuthPasswordVisible(false);
                }}
                className="w-full bg-slate-100 text-slate-700 rounded-xl py-2 text-xs font-black uppercase"
              >
                {authMode === "login"
                  ? "Non hai account? Registrati"
                  : "Hai gia account? Accedi"}
              </button>
            ) : (
              <div className="grid grid-cols-1 gap-2">
                {authRecoveryNeedsCode && (
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError("");
                      setAuthInfo("");
                      setAuthResetPhase("request");
                      setAuthResetCode("");
                      setAuthPassword("");
                      setAuthPasswordVisible(false);
                    }}
                    className="w-full bg-slate-100 text-slate-700 rounded-xl py-2 text-xs font-black uppercase"
                  >
                    Invia un nuovo codice
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("login");
                    setAuthError("");
                    setAuthInfo("");
                    resetAuthRecoveryState();
                    setAuthPassword("");
                    setAuthPasswordVisible(false);
                  }}
                  className="w-full bg-slate-100 text-slate-700 rounded-xl py-2 text-xs font-black uppercase"
                >
                  Torna al login
                </button>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
};

export default AuthGate;
