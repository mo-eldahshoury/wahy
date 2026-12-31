#!/usr/bin/env python3
"""Convert QUL exports to public/qul/. Usage:
  python3 scripts/import-qul.py <layout.db> <words.db> [--page-fonts]
Word text is copied byte for byte."""
import json, os, sqlite3, sys

args = [a for a in sys.argv[1:] if not a.startswith('--')]
if len(args) != 2:
    sys.exit(__doc__)
layout, script = (sqlite3.connect(f'file:{p}?mode=ro', uri=True) for p in args)
cols = {r[1] for r in script.execute('PRAGMA table_info(words)')}
key = 'id' if 'id' in cols else 'word_index'
words = {int(i): [int(s), int(a), t] for i, s, a, t in script.execute(f'SELECT {key}, surah, ayah, text FROM words')}

pages = {}
query = ('SELECT page_number, line_number, line_type, is_centered, first_word_id, last_word_id, surah_number '
         'FROM pages ORDER BY page_number, line_number')
for page, n, kind, center, first, last, surah in layout.execute(query):
    line = {'n': int(n), 'type': kind, 'center': bool(int(center or 0))}
    if surah not in (None, ''):
        line['surah'] = int(surah)
    if kind == 'ayah':
        line['words'] = [words[i] for i in range(int(first), int(last) + 1)]  # KeyError = mismatched files
    pages.setdefault(int(page), []).append(line)

if sorted(pages) != list(range(1, 605)):
    sys.exit(f'Expected pages 1-604, got {len(pages)}. Use a 604-page, 15-line layout.')
os.makedirs('public/qul/pages', exist_ok=True)
for page, lines in pages.items():
    with open(f'public/qul/pages/{page}.json', 'w', encoding='utf-8') as f:
        json.dump({'page': page, 'lines': lines}, f, ensure_ascii=False, separators=(',', ':'))
with open('public/qul/manifest.json', 'w') as f:
    json.dump({'pages': 604, 'pageFonts': '--page-fonts' in sys.argv}, f)
print('Wrote 604 pages to public/qul/')
