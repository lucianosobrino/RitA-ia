import os

file_path = r'c:\Sviluppo\VisualCode\LiSA\LiSA-zencoder\src\App.jsx'
with open(file_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

# ListItemEditModal block starts at 8325 (0-indexed 8324)
# Ends at 8386 (0-indexed 8385)

modal_component = """      <ListItemEditModal
        showListItemEditModal={showListItemEditModal}
        renderModalCloseButton={renderModalCloseButton}
        closeListItemEditModal={closeListItemEditModal}
        listItemEditNameDraft={listItemEditNameDraft}
        setListItemEditNameDraft={setListItemEditNameDraft}
        listItemEditNoteDraft={listItemEditNoteDraft}
        setListItemEditNoteDraft={setListItemEditNoteDraft}
        saveListItemEdit={saveListItemEdit}
      />
"""

new_lines = lines[:8324] + [modal_component] + lines[8386:]

with open(file_path, 'w', encoding='utf-8') as f:
    f.writelines(new_lines)
