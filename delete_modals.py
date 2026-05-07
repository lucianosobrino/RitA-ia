import os

file_path = r'c:\Sviluppo\VisualCode\LiSA\LiSA-zencoder\src\App.jsx'
with open(file_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

# line numbers are 1-based, so 9891 is index 9890
# 10457 is index 10456
new_lines = lines[:9890] + lines[10457:]

with open(file_path, 'w', encoding='utf-8') as f:
    f.writelines(new_lines)
