def check_jsx_balance(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Very simple check for <div and </div
    opens = content.count('<div')
    closes = content.count('</div')
    print(f"Opens: {opens}, Closes: {closes}")

check_jsx_balance(r'c:\Sviluppo\VisualCode\LiSA\LiSA-zencoder\src\App.jsx')
