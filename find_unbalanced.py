import re

def find_unbalanced_line(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        lines = f.readlines()
    
    balance = 0
    for i, line in enumerate(lines):
        opens = len(re.findall(r'<div\b', line))
        closes = len(re.findall(r'</div\b', line))
        balance += opens - closes
        if balance < 0:
            print(f"Balance went negative at line {i+1}: {line.strip()}")
            balance = 0 # reset to continue finding others
    
    print(f"Final balance: {balance}")

find_unbalanced_line(r'c:\Sviluppo\VisualCode\LiSA\LiSA-zencoder\src\App.jsx')
