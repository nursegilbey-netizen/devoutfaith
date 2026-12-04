#!/usr/bin/env python3
"""
Strong's importer for Scripture Foundations.

Inputs (all openly licensed)
  sources/kjv_strongs.csv                         KJV with Strong's numbers (Bible SuperSearch), public domain
  sources/lexicons/strongs-greek-dictionary.js    Strong's Greek dictionary, Open Scriptures, CC BY-SA
  sources/lexicons/strongs-hebrew-dictionary.js   Strong's Hebrew dictionary, Open Scriptures, CC BY-SA
  sources/lexicons/TBESG ... .txt                 STEPBible Greek brief lexicon (Abbott-Smith), Tyndale House, CC BY 4.0
  sources/lexicons/TBESH ... .txt                 STEPBible Hebrew brief lexicon (BDB-based), Tyndale House, CC BY 4.0

Outputs
  public/data/kjv-strongs.json   tags aligned to the VERIFIED KJV text (public/data/kjv.json)
  public/data/lexicon.json       Hebrew + Greek entries keyed "H7225" / "G3439"
  src/bible/strongs-manifest.json  coverage report + checksums

The KJV text shown in the app is never taken from the CSV. Each CSV word's tags are copied onto the
matching word of the verified text (case, punctuation and hyphens ignored). Words the CSV has that the
verified text lacks (Psalm titles, epistle subscriptions) are dropped with their tags.

Usage: python3 -I scripts/import_strongs.py sources/kjv_strongs.csv sources/lexicons
"""
import csv, hashlib, json, re, sys, difflib, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
csv_path, lex_dir = map(Path, sys.argv[1:3])

kjv = json.loads((ROOT / 'public/data/kjv.json').read_text())['b']
key = lambda w: re.sub(r'[^a-z0-9]', '', w.lower())

# ── 1. Parse CSV into words with tags ─────────────────────────────────────────
lines = csv_path.read_text(encoding='utf-8-sig').splitlines()
start = next(i for i, l in enumerate(lines) if l.startswith('"Verse ID"'))
rows = [r for r in csv.reader(lines[start + 1:]) if r]
TAG = re.compile(r'\{\(?([GH])(\d+)\)?\}')

def csv_words(text):
    """[(word, tags, phrase_id)] — a tag group belongs to the whole phrase written before it,
    e.g. "only begotten{G3439}" or "In the beginning{H7225}". Morph codes become 'm8804'."""
    out = []
    pos = 0
    pid = 0
    for m in re.finditer(r'((?:\{[^}]*\})+)', text):
        tags = []
        for t in re.finditer(r'\{(\()?([GH])(\d+)\)?\}', m.group(1)):
            num = int(t.group(3))
            # Hebrew numbers above 8674 are verb-form (TVM) codes, sometimes written without brackets.
            is_morph = bool(t.group(1)) or (t.group(2) == 'H' and num > 8674)
            tags.append(('m' if is_morph else t.group(2)) + str(num))
        ws = [w for w in text[pos:m.start()].split() if re.search(r'[A-Za-z0-9]', w)]   # skip bare punctuation
        pid += 1
        if ws:
            for w in ws:
                out.append([w, tags, pid])
        elif out:                      # tags with no new words (e.g. {H853}) join the previous phrase
            for item in out:
                if item[2] == out[-1][2]:
                    item[1] = item[1] + tags
        pos = m.end()
    for w in text[pos:].split():
        if re.search(r'[A-Za-z0-9]', w):
            out.append([w, [], 0])
    return out

aligned = [[[''] * len(ch) for ch in book] for book in kjv]
stats = dict(verses=0, words=0, tagged_words=0, csv_tagged_words=0, transferred=0, dropped_tags=0)
dropped_examples = []

for vid, bname, bnum, c, v, text in rows:
    b, c, v = int(bnum) - 1, int(c), int(v)
    ours = kjv[b][c - 1][v - 1].split()
    theirs = csv_words(text)
    ok, tk = [key(w) for w in ours], [key(w) for w, _, _ in theirs]
    sm = difflib.SequenceMatcher(a=ok, b=tk, autojunk=False)
    tags_for = [[] for _ in ours]
    phrase = [0 for _ in ours]
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == 'equal' or (op == 'replace' and i2 - i1 == j2 - j1):   # same words, or 1:1 spelling variants
            for k in range(i2 - i1):
                tags_for[i1 + k] = theirs[j1 + k][1]
                phrase[i1 + k] = theirs[j1 + k][2]
        elif op == 'replace' and (i2 - i1) == 1:                          # e.g. "Beer-sheba" vs "Beer sheba"
            tags_for[i1] = list(dict.fromkeys(t for _, ts, _ in theirs[j1:j2] for t in ts))
            phrase[i1] = theirs[j1][2]
        elif op == 'replace' and (j2 - j1) == 1:                          # CSV glued words: "thee;(for"
            for k in range(i1, i2):
                tags_for[k] = theirs[j1][1]
                phrase[k] = theirs[j1][2]
        elif op in ('insert', 'replace'):
            n = len({p for _, ts, p in theirs[j1:j2] if ts})
            stats['dropped_tags'] += n
            if n and len(dropped_examples) < 12:
                dropped_examples.append(f'{bname} {c}:{v}: ' + ' '.join(w for w, _, _ in theirs[j1:j2])[:80])
    # encode phrases: "start-end:H7225,m8804;i:..." (token ranges inclusive, only tagged phrases)
    parts, i = [], 0
    while i < len(ours):
        if not tags_for[i]:
            i += 1; continue
        j = i
        while j + 1 < len(ours) and phrase[j + 1] == phrase[i] and phrase[i] and tags_for[j + 1] == tags_for[i]:
            j += 1
        parts.append((f'{i}' if i == j else f'{i}-{j}') + ':' + ','.join(tags_for[i]))
        i = j + 1
    enc = ';'.join(parts)
    aligned[b][c - 1][v - 1] = enc
    stats['verses'] += 1
    stats['words'] += len(ours)
    stats['tagged_words'] += sum(1 for ts in tags_for if any(t[0] in 'GH' for t in ts))
    stats['csv_tagged_words'] += sum(1 for _, ts, _ in theirs if any(t[0] in 'GH' for t in ts))

# ── 2. Lexicon: Strong's (Open Scriptures) + modern definitions (STEPBible) + counts from the tags ──
def load_os(name):
    txt = (lex_dir / name).read_text(encoding='utf-8')
    return json.loads(txt[txt.index('{', txt.index('=')):txt.rindex('}') + 1])

os_lex = {**load_os('strongs-greek-dictionary.js'), **load_os('strongs-hebrew-dictionary.js')}

POS = {
    'N-M': 'noun, masculine', 'N-F': 'noun, feminine', 'N-N': 'noun, neuter', 'N': 'noun', 'N-PRI': 'proper noun',
    'N-M-P': 'name of a person', 'N-F-P': 'name of a person', 'N-M-L': 'name of a place', 'N-F-L': 'name of a place',
    'N-M-T': 'name of a people', 'N-L': 'name of a place', 'N-P': 'name of a person', 'N-T': 'name of a people',
    'V': 'verb', 'A': 'adjective', 'ADV': 'adverb', 'Adv': 'adverb', 'PREP': 'preposition', 'Prep': 'preposition',
    'CONJ': 'conjunction', 'Conj': 'conjunction', 'PRT': 'particle', 'Prt': 'particle', 'Intg': 'interrogative',
    'INJ': 'interjection', 'Intj': 'interjection', 'P': 'pronoun', 'R': 'pronoun', 'D': 'demonstrative',
    'T': 'article', 'Art': 'article', 'Pron': 'pronoun', 'Neg': 'negative particle', 'Punc': 'punctuation',
}
def pos_of(code):
    c = (code or '').split(':', 1)[-1]
    if c in POS: return POS[c]
    head = c.split('-')[0]
    if c.startswith('N-') and c.endswith('-P'): return 'name of a person'
    if c.startswith('N-') and c.endswith('-L'): return 'name of a place'
    return POS.get(head, '')

def clean_html(h):
    h = re.sub(r'<br\s*/?>', '\n', h, flags=re.I)
    h = re.sub(r'<[^>]+>', '', h)
    h = h.replace('&nbsp;', ' ').replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>')
    lines = [re.sub(r'\s+', ' ', l).strip(' ;') for l in h.split('\n')]
    lines = [re.sub(r'^:\s*', '', l.replace('__', '').replace('§', '').strip()) for l in lines]
    return [l for l in lines if l and l not in (':', '†', '(AS)')]

step = {}
for fname in sorted(lex_dir.glob('TBES*.txt')):
    for line in fname.read_text(encoding='utf-8').splitlines():
        m = re.match(r'^([GH])0*(\d+)([A-Za-z]?)\t', line)
        if not m: continue
        cols = line.split('\t')
        if len(cols) < 8: continue
        sid = f'{m.group(1)}{int(m.group(2))}'
        e = step.setdefault(sid, {'w': cols[3], 'tr': cols[4], 'pos': pos_of(cols[5]), 'glosses': [], 'def': clean_html(cols[7]), 'aram': cols[5].startswith('A:')})
        g = cols[6].strip()
        if g and g not in e['glosses'] and cols[3] == e['w']: e['glosses'].append(g)   # same word only (not e.g. a name sharing the number)

# occurrence counts straight from the KJV tags
occ, verses_with = {}, {}
for book in aligned:
    for ch in book:
        for enc in ch:
            seen = set()
            for part in (enc.split(';') if enc else []):
                for t in part.split(':')[1].split(','):
                    if t[0] in 'GH':
                        occ[t] = occ.get(t, 0) + 1
                        seen.add(t)
            for t in seen: verses_with[t] = verses_with.get(t, 0) + 1

lexicon = {}
for sid in sorted(set(os_lex) | {k for k in step if k in occ}, key=lambda s: (s[0], int(s[1:]))):
    o, st = os_lex.get(sid, {}), step.get(sid, {})
    der = (o.get('derivation') or '').strip().rstrip(';').strip()
    e = {
        'w': unicodedata.normalize('NFC', (o.get('lemma') or st.get('w') or '').strip()),
        'x': (o.get('xlit') or o.get('translit') or '').strip(),
        'p': (o.get('pron') or '').strip(),
        'pos': st.get('pos', ''),
        'g': st.get('glosses', [])[:4],          # brief glosses (STEPBible)
        'md': st.get('def', []),                  # modern definition: Abbott-Smith (Greek) / BDB-based (Hebrew)
        'sd': (o.get('strongs_def') or '').strip(),  # Strong's own definition (1890)
        'der': der,
        'kjv': (o.get('kjv_def') or '').strip(),
        'occ': occ.get(sid), 'vc': verses_with.get(sid),
        'r': list(dict.fromkeys(re.findall(r'\b([GH]\d+)\b', der))),
        'aram': 1 if st.get('aram') else None,
    }
    lexicon[sid] = {k: v for k, v in e.items() if v not in ('', [], None)}

# ── 3. Validation ─────────────────────────────────────────────────────────────
errors = []
if stats['verses'] != 31102: errors.append(f"verses {stats['verses']}")
coverage = stats['tagged_words'] / stats['csv_tagged_words']
if coverage < 0.98: errors.append(f'coverage {coverage:.3%}')
used = {t for book in aligned for ch in book for v in ch for part in (v.split(';') if v else []) for t in part.split(':')[1].split(',') if t[0] in 'GH'}
missing = sorted(used - set(lexicon), key=lambda s: (s[0], int(s[1:])))
if len(missing) > 5: errors.append(f'{len(missing)} tagged numbers missing from lexicon')
if errors:
    print('Strong\'s import FAILED:', errors); sys.exit(2)

out_tags = json.dumps({'b': aligned}, separators=(',', ':'))
out_lex = json.dumps(lexicon, ensure_ascii=False, separators=(',', ':'))
(ROOT / 'public/data/kjv-strongs.json').write_text(out_tags)
(ROOT / 'public/data/lexicon.json').write_text(out_lex, encoding='utf-8')
sha = lambda b: hashlib.sha256(b).hexdigest()
manifest = {
    'tagsSource': 'KJV with Strong\'s numbers (Bible SuperSearch export), public domain',
    'lexiconSources': [
        "Strong's Greek and Hebrew dictionaries (1890), JSON by Open Scriptures, CC BY-SA",
        'STEPBible brief lexicons TBESG/TBESH, Tyndale House Cambridge, CC BY 4.0 (Greek from Abbott-Smith; Hebrew based on BDB)',
    ],
    'csvSha256': sha(csv_path.read_bytes()),
    'tagsSha256': sha(out_tags.encode()), 'lexiconSha256': sha(out_lex.encode()),
    **stats, 'coverage': round(coverage, 5), 'lexiconEntries': len(lexicon),
    'hebrewEntries': sum(1 for k in lexicon if k[0] == 'H'), 'greekEntries': sum(1 for k in lexicon if k[0] == 'G'),
    'distinctNumbersUsed': len(used), 'numbersMissingFromLexicon': missing,
    'droppedExamples': dropped_examples,
}
(ROOT / 'src/bible/strongs-manifest.json').write_text(json.dumps(manifest, indent=1, ensure_ascii=False))
print(json.dumps({k: manifest[k] for k in ('verses', 'words', 'tagged_words', 'csv_tagged_words', 'coverage', 'dropped_tags', 'lexiconEntries', 'distinctNumbersUsed')}, indent=1))
print('missing from lexicon:', missing[:20])
print('dropped examples:', dropped_examples[:6])
