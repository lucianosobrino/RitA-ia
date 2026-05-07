import sys
import os

file_path = r'c:\Sviluppo\VisualCode\LiSA\LiSA-zencoder\src\App.jsx'

with open(file_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

# Blocco 1: Ghost settings/stores da 8264 a 10014
start_ghost_1 = 8263
end_ghost_1 = 10014

# Rimuovo il primo blocco
new_lines = lines[:start_ghost_1]

# Devo mantenere l'Auth Gate che iniziava a 10015
# Ma prima dell'Auth Gate c'erano dei div non chiusi?
# Vediamo line 8263: it was "/>" from GenericResponseModal.

# Cerco l'Auth Gate originale
auth_gate_start = 10014 # index for line 10015
auth_gate_end = 10255 # index for line 10256 (ends with "</div>\n      )}", wait, let's verify)

# I'll search for the Auth gate marker
auth_gate_marker = '{AUTH_MVP_CONFIG.enabled && (authCheckingSession || mustAuthGate) && ('
auth_gate_idx = -1
for i, line in enumerate(lines):
    if auth_gate_marker in line:
        auth_gate_idx = i
        break

if auth_gate_idx != -1:
    # Keep up to line 8263
    # Then append the Auth gate and the other "unique" modals
    
    # I want to find the other unique modals after line 10257
    # Like ListItemDelete, ListItemEdit, etc.
    unique_modals_start = 10256
    unique_modals_end = 12207 # before ErrorModal
    
    clean_lines = lines[:8263]
    clean_lines.append('\n      {/* AUTH GATE */}\n')
    clean_lines.extend(lines[auth_gate_idx:10255])
    clean_lines.append('\n      {/* UNIQUE OVERLAYS */}\n')
    clean_lines.extend(lines[10256:12207])
    
    # Now append ErrorModal component properly
    clean_lines.append('\n      <ErrorModal\n')
    clean_lines.append('        errorModal={errorModal}\n')
    clean_lines.append('        errorModalActionBusy={errorModalActionBusy}\n')
    clean_lines.append('        setErrorModalActionBusy={setErrorModalActionBusy}\n')
    clean_lines.append('        closeErrorModal={closeErrorModal}\n')
    clean_lines.append('      />\n')
    
    # Closing the main container and the component
    clean_lines.append('    </div>\n')
    clean_lines.append('  );\n')
    clean_lines.append('};\n')
    clean_lines.append('\nexport default App;\n')

    with open(file_path, 'w', encoding='utf-8') as f:
        f.writelines(clean_lines)
    print(f"File App.jsx riparato. Rimossi blocchi duplicati.")
else:
    print("Auth gate marker not found!")
