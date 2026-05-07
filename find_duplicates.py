
import re

file_path = r'c:\Sviluppo\VisualCode\LiSA\LiSA-zencoder\src\App.jsx'

with open(file_path, 'r', encoding='utf-8-sig') as f:
    lines = f.readlines()

declarations = {}
for i, line in enumerate(lines):
    # Match const/let/var name = ... or const { name } = ...
    # Simplified match for names
    matches = re.findall(r'\b(?:const|let|var)\s+({[\s\S]*?}|\[[\s\S]*?\]|\w+)\b', line)
    for m in matches:
        if m.startswith('{') or m.startswith('['):
            # Extract names from destructuring
            names = re.findall(r'\b(\w+)\b', m)
            for name in names:
                if name not in declarations:
                    declarations[name] = []
                declarations[name].append(i + 1)
        else:
            name = m
            if name not in declarations:
                declarations[name] = []
            declarations[name].append(i + 1)

for name, line_nums in declarations.items():
    if len(line_nums) > 1:
        # Check if it's actually a redeclaration in the same scope (heuristic)
        # For now, just print all potential duplicates
        print(f"Potential duplicate: {name} at lines {line_nums}")
