import os

file_path = r'c:\Sviluppo\VisualCode\LiSA\LiSA-zencoder\src\App.jsx'
with open(file_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

# SocialDeleteModal block starts at 8545 (0-indexed 8544)
# Ends at 8592 (0-indexed 8591)
social_delete_comp = """      <SocialDeleteModal
        showSocialDeleteModal={showSocialDeleteModal}
        socialDeleteData={socialDeleteData}
        confirmDeleteSocialSuggestion={confirmDeleteSocialSuggestion}
        setShowSocialDeleteModal={setShowSocialDeleteModal}
        setSocialDeleteData={setSocialDeleteData}
      />
"""

# AiRecipeModal block starts at 8595 (0-indexed 8594)
# Ends at 8640 (0-indexed 8639)
ai_recipe_comp = """      <AiRecipeModal
        selectedAiRecipe={selectedAiRecipe}
        setSelectedAiRecipe={setSelectedAiRecipe}
      />
"""

new_lines = lines[:8544] + [social_delete_comp] + lines[8592:8594] + [ai_recipe_comp] + lines[8640:]

with open(file_path, 'w', encoding='utf-8') as f:
    f.writelines(new_lines)
