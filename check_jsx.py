import re

def check_jsx_structure(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Extract only the return block of App component
    # Start after "return (" at line 7809
    lines = content.splitlines()
    return_block = "\n".join(lines[7809:9982])
    
    # Count tags
    div_opens = len(re.findall(r'<div\b', return_block))
    div_closes = len(re.findall(r'</div\b', return_block))
    
    print(f"In return block: <div: {div_opens}, </div: {div_closes}")
    
    # Check for adjacent top-level elements
    # (This is hard with regex, but we can look for common siblings)

check_jsx_structure(r'c:\Sviluppo\VisualCode\LiSA\LiSA-zencoder\src\App.jsx')
