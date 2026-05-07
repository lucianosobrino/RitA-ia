import os

file_path = r'c:\Sviluppo\VisualCode\LiSA\LiSA-zencoder\src\App.jsx'
with open(file_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

# line numbers are 1-based
# Range 1: 8906 to 9030 -> indices 8905 to 9029
# Range 2: 9658 to 9892 -> indices 9657 to 9891 (wait, my new insertion was after 9891, so 9892 is where it starts)
# Actually, I'll delete them carefully.

# Range 1: CategoryManager duplicate
# 8906 is "{showCategoryManager && ("
# 9030 is "      )}" (closed at 9030)
r1_start = 8905
r1_end = 9030

# Range 2: EconomicoModal duplicate
# 9658 is "{showEconomicoModal && ("
# 9891 was where I had the empty space before my new insertions.
# 9891 in current file is the empty line before "showEconomicoModal && (" (my new component version)
r2_start = 9657
r2_end = 9891

new_lines = lines[:r1_start] + lines[r1_end:r2_start] + lines[r2_end:]

with open(file_path, 'w', encoding='utf-8') as f:
    f.writelines(new_lines)
