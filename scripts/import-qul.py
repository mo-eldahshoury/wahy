#!/usr/bin/env python3
"""Build public/qul/pages/*.json and manifest.json from the locked QUL resources.
Word text is copied verbatim and joined to the layout strictly by word id."""
import json, os, sqlite3

LAYOUT = 'public/qul/kfgqpc-v2-layout-1421h-print/qpc-v2-15-lines.db'
WORDS = 'public/data/qpc-hafs-script-with-tajweed/qpc-hafs-tajweed.json'

with open(WORDS, encoding='utf-8') as f:
    words = {w['id']: [int(w['surah']), int(w['ayah']), w['text']] for w in json.load(f).values()}
# Basmalah: the four words of 1:1, without its ayah-number word
basmalah = [w for i, w in sorted(words.items()) if w[:2] == [1, 1]][:4]

pages, used = {}, []
db = sqlite3.connect(f'file:{LAYOUT}?mode=ro', uri=True)
for page, n, kind, center, first, last, surah in db.execute(
        'SELECT page_number,line_number,line_type,is_centered,first_word_id,last_word_id,surah_number '
        'FROM pages ORDER BY page_number,line_number'):
    line = {'n': int(n), 'type': kind, 'center': bool(center)}
    if surah not in (None, ''):
        line['surah'] = int(surah)
    if kind == 'ayah':
        ids = range(int(first), int(last) + 1)
        used.extend(ids)
        line['words'] = [words[i] for i in ids]
    elif kind == 'basmallah':
        line['words'] = basmalah
    pages.setdefault(int(page), []).append(line)

assert sorted(pages) == list(range(1, 605)), 'expected 604 pages'
assert used == sorted(words), 'every word id must appear exactly once, in order'

os.makedirs('public/qul/pages', exist_ok=True)
starts, counts = [], [0] * 114
for s, a, _ in words.values():
    counts[s - 1] = max(counts[s - 1], a)
for page in range(1, 605):
    lines = pages[page]
    starts.append(next(l for l in lines if l['type'] == 'ayah')['words'][0][:2])
    with open(f'public/qul/pages/{page}.json', 'w', encoding='utf-8') as f:
        json.dump({'page': page, 'lines': lines}, f, ensure_ascii=False, separators=(',', ':'))
with open('public/qul/manifest.json', 'w') as f:
    json.dump({'pages': 604, 'starts': starts, 'counts': counts}, f, separators=(',', ':'))
kinds = [l['type'] for p in pages.values() for l in p]
print('words', len(used), '| ayahs', sum(counts), '| headers', kinds.count('surah_name'), '| basmalah', kinds.count('basmallah'))
