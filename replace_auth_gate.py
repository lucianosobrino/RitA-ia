import os

file_path = r'c:\Sviluppo\VisualCode\LiSA\LiSA-zencoder\src\App.jsx'
with open(file_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

# AuthGate block starts at 8267 (0-indexed 8266)
# Ends at 8507 (0-indexed 8506)

auth_gate_component = """      <AuthGate
        authCheckingSession={authCheckingSession}
        mustAuthGate={mustAuthGate}
        appIsOnline={appIsOnline}
        handleAuthSubmit={handleAuthSubmit}
        authMode={authMode}
        authIsPasswordRecovery={authIsPasswordRecovery}
        authRecoveryNeedsCode={authRecoveryNeedsCode}
        licenseStatus={licenseStatus}
        authEmail={authEmail}
        setAuthEmail={setAuthEmail}
        authResetCode={authResetCode}
        setAuthResetCode={setAuthResetCode}
        authPasswordVisible={authPasswordVisible}
        authPassword={authPassword}
        setAuthPassword={setAuthPassword}
        setAuthPasswordVisible={setAuthPasswordVisible}
        authRememberMe={authRememberMe}
        setAuthRememberMe={setAuthRememberMe}
        authInfo={authInfo}
        authError={authError}
        authLoading={authLoading}
        setAuthMode={setAuthMode}
        setAuthError={setAuthError}
        setAuthInfo={setAuthInfo}
        resetAuthRecoveryState={resetAuthRecoveryState}
        setAuthResetPhase={setAuthResetPhase}
      />
"""

new_lines = lines[:8266] + [auth_gate_component] + lines[8507:]

with open(file_path, 'w', encoding='utf-8') as f:
    f.writelines(new_lines)
