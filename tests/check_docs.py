#!/usr/bin/env python3
"""Compares what README.md says with index.html, tools/build_catalog.py and the files under data/: numbers, limits, names of buttons,
which hosts are read, the rows of the search lists against the card data.

Usage: python3 -I tests/check_docs.py [/path/to/the/repository] [/path/to/the/downloaded/csv.gz/files]
Optional: SUITE_LOGS=/dir/with/the/logs/suite compares the README's "自動檢查 N 項全數通過" with the logs suite_test*.log of a full run of tests/run.sh.
With the downloads it also builds the catalogue again in a temporary folder (a few minutes). Prints PASS/FAIL lines; exit code 1 when anything fails.
"""
import glob
import gzip
import json
import os
import re
import sys

root = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read(rel):
    with open(os.path.join(root, rel), encoding='utf-8') as f:
        return f.read()


readme, page, build = read('README.md'), read('index.html'), read('tools/build_catalog.py')
res = []


def ok(name, cond, extra=''):
    res.append(('PASS ' if cond else 'FAIL ') + name + (' :: ' + extra if extra else ''))


def section(title):
    """Text of the README section that starts with this heading line, up to the next heading of the same or a higher level."""
    m = re.search(r'^(#+) ' + re.escape(title) + r'\s*$', readme, re.M)
    if not m:
        return ''
    rest = readme[m.end():]
    n = re.search(r'^#{1,%d} ' % len(m.group(1)), rest, re.M)
    return rest[:n.start()] if n else rest


heads = re.findall(r'^#+ .*$', readme, re.M)
# the section now covers sets as well, so its heading changed
CAT = '人偶和套組的資料怎麼來'
ok('D the Rebrickable section has its own heading again', '### ' + CAT in heads and '### 人偶細節的資料怎麼來' not in heads and 'build_catalog.py' in section(CAT) and 'build_catalog.py' not in section('台灣賣場的開價是怎麼來的'),
   ' | '.join(h for h in heads if h.startswith('###')))
tw = section('台灣賣場的開價是怎麼來的')
ok('D the feature table does not promise a picture or every listing', '列出每一筆的價格、賣場、標題、縮圖和賣家' not in readme and '每一類最多列 10 筆' in readme)
ok('D thumbnails: says which ones are shown', '縮圖用 BigGo 的圖片主機' not in readme and '只限 BigGo 自己和蝦皮、Yahoo 拍賣、iOPEN Mall、樂天市場的圖片主機' in tw and '縮圖能不能顯示還沒確認' in section('測試狀況'))
ok('D the window text in the page does not send people to a picture', '請看標題和圖片確認' not in page and '沒有縮圖的要點進賣場看' in page)
ok('D the note about rows left out says they are the dearer ones', "' 筆比較貴的沒有列出，可以到 BigGo 看。</p>'" in page)
ok('D basis and risk: hedged, names both hosts, mentions the bot screening, right tab name',
   '找不到這個搜尋服務的公開文件或使用規範' in tw and '`biggo.com.tw` 的 `robots.txt`' in tw and '`api.biggo.com` 沒有 `robots.txt`' in tw and '請驗證你不是機器人' in tw and '拒絕過自動化瀏覽器' in tw
   and '「自選」分頁' in tw and '自選商店' not in readme and '只有這種回應允許別的網頁讀取' not in readme and '自選商店' not in page)
priv = section('隱私與使用條款')
ok('D privacy section mentions the BigGo look-up and how to switch it off', 'BigGo' in priv and 'IP 位址' in priv and '設定裡關掉' in priv and '預設開啟' in priv, priv[:60].replace('\n', ' '))
ok('D what is sent: says a number look-up and a reopened record are looked up too, and what "30 minutes" means', '用編號查到一款（包含在「搜尋」頁或收藏點開一款、點套組或人偶接著查下一筆）' in tw and '從紀錄打開一筆舊的結果' in tw and '同一個編號 30 分鐘內不會再查' in tw and '結果只在記憶體裡留 30 分鐘' not in readme and 'IP 位址' in tw
   and '用編號查到一款' in priv)
ok('D settings help in the page says the same', '辨識出人偶或套組、用編號查到一款，或打開一筆掃描紀錄後，會把編號送到 BigGo 比價，查蝦皮、露天等賣場現在的開價。只會送出編號（例如 st003），不會送出照片。' in page and '（或打開一筆掃描紀錄）' not in page)
ok('D parts: the reason given matches the saved sample', '零件編號太短' not in readme and '零件的價格跟顏色有關' in tw and '`3001`' in tw)
ok('D the 20-number sample is stated in the page\'s own terms', '4 個有四筆以上在賣，7 個只有一筆，4 個只找到零件、合售、周邊或已下架的，5 個完全沒有商品' in tw and '大約 45% 已經下架' in tw)
ok('D sold prices: "not found", not "none exists"', '沒有任何一個公開成交價' not in readme and '都找不到可以查成交價的地方' in readme and '賣掉的商品就只是下架' not in readme)
ok('D testing section says the price look-up was not tried on a phone', '台灣賣場的開價還沒有在手機上試過' in section('測試狀況'))
ok('D the links row: parts get BrickLink only', '零件只有 BrickLink' in section('功能'))
ok('D round seven: 17 reported, 11 upheld, 1 more found by the verifiers', '回報 17 個，複核後成立 11 個，複核時另外找到 1 個' in readme)
ok('D 346 is out of all 16,868 numbers', '16,868 個編號裡有 346 個在套組目前的清單裡找不到' in readme and '其中 346 個編號' not in readme and '16,861' not in readme)
# the data date is no longer "today" written a second time, it is the newest day on which a source file was downloaded (SOURCE_DAYS). The question
# is the same: is that day worked out on the clock, and in the form, of the day the download cache is compared with. So: no other clock anywhere,
# "today" once, the day of a downloaded file written one way in both places (the cache test and SOURCE_DAYS), and the date taken from SOURCE_DAYS.
day_of_file = "time.strftime('%Y-%m-%d', time.localtime(os.path.getmtime(path)))"
ok('D build script: data date and cache day use the same clock',
   'time.gmtime' not in build and 'utcnow' not in build and 'datetime' not in build and build.count('time.localtime(') == 3
   and build.count("today = time.strftime('%Y-%m-%d', time.localtime())") == 1 and build.count(day_of_file) == 2
   and 'if not have or (not OFFLINE and ' + day_of_file + ' != today):' in build and 'SOURCE_DAYS.append(' + day_of_file + ')' in build
   and "'updated': max(SOURCE_DAYS)}" in build and build.count("'updated':") == 1,
   '%d gmtime, %d localtime (%d of them "today", %d the day of a downloaded file)' % (build.count('time.gmtime'), build.count('time.localtime('), build.count('time.localtime()'), build.count(day_of_file)))
# the behaviour itself is in suites/C1.js and F1.js
ok('D page: narrow-screen rule, cross-tab look-up and the rewritten-answer guard are present', '@media (max-width:350px){ .twrow .big{font-size:16px} }' in page and 'if (!twWas && settings.tw && current) lookUpTw(current);' in page and "j.is_suggest_query !== true && num(j.total) > j.list." in page)
# things that must stay true
# the counts of files and numbers are compared with data/ further down, so they are not repeated here as literals (they change with every rebuild)
ok('D README still states the data numbers', all(s in readme for s in ['17,453', '17,062', '191 個編號', 'FORCE=1']) and '17,055' not in readme,
   ' '.join(s for s in ['17,453', '17,062', '191 個編號', 'FORCE=1'] if s not in readme))
ok('D no leftover of the links-only wording', not re.search(r'不會自己顯示行情數字|網頁本身不顯示價格數字|為什麼不自動帶入價格|沒有價格數字', readme + page))

# ---------------------------------------------------------------------------------------------------------------
# the details are on the card (no window), a number can be typed, and the catalogue now has sets.
# Everything below is read from the files in the repository; nothing is downloaded.
data_dir = os.path.join(root, 'data')


def load(rel):
    with open(os.path.join(data_dir, rel), encoding='utf-8') as f:
        return json.load(f)


def num_after(pattern, text=None):
    r"""The number a README sentence states, e.g. num_after(r'共 ([\d,]+) 個編號') -> 16868.
    When the sentence is not there the answer is NaN, which equals nothing, so the check that uses it fails instead of crashing."""
    m = re.search(pattern, readme if text is None else text)
    return int(m.group(1).replace(',', '')) if m else float('nan')


# the page's own rules for which file holds a number (figShard / setShard in index.html), written again here
def fig_shard(key):
    m = re.match(r'^([a-z]+)(\d{0,6})', key)
    return '%s-%d' % (m.group(1)[:8], (int(m.group(2)) if m.group(2) else 0) // 250) if m else '_-0'


def set_shard(key):
    m = re.match(r'^([a-z]*)(\d{0,7})', key)
    return 'a-' + m.group(1)[:3] if m.group(1) else 'n-%d' % (int(m.group(2)) // 250) if m.group(2) else '_'


KEY_OK = re.compile(r'^[a-z0-9][a-z0-9._-]{0,39}$')
meta = load('meta.json')
figs, sets, misfiled, sizes = {}, {}, [], {'fig': [], 'set': []}
for sub, field, into, rule in (('fig', 'figs', figs, fig_shard), ('set', 'sets', sets, set_shard)):
    for name in sorted(os.listdir(os.path.join(data_dir, sub))):
        if not name.endswith('.json'):
            misfiled.append(sub + '/' + name)
            continue
        sizes[sub].append(os.path.getsize(os.path.join(data_dir, sub, name)))
        for key, rec in load(sub + '/' + name)[field].items():
            if rule(key) != name[:-5] or not KEY_OK.match(key) or key in into:
                misfiled.append('%s/%s:%s' % (sub, name, key))
            into[key] = rec
cat_text = section(CAT)

ok('D figures: README, meta.json and the files agree on how many numbers and files there are',
   num_after(r'共 ([\d,]+) 個編號') == meta.get('figs') == len(figs) and num_after(r'`data/fig/` 底下 ([\d,]+) 個檔案') == meta.get('files') == len(sizes['fig']),
   'README %s in %s, meta %s in %s, files hold %d in %d' % (num_after(r'共 ([\d,]+) 個編號'), num_after(r'`data/fig/` 底下 ([\d,]+) 個檔案'), meta.get('figs'), meta.get('files'), len(figs), len(sizes['fig'])))
ok('D sets: README, meta.json and the files agree on how many entries and files there are',
   num_after(r'可以查的編號共 ([\d,]+) 個') == meta.get('sets') == len(sets) and num_after(r'`data/set/` 底下 ([\d,]+) 個檔案') == meta.get('set_files') == len(sizes['set']),
   'README %s in %s, meta %s in %s, files hold %d in %d' % (num_after(r'可以查的編號共 ([\d,]+) 個'), num_after(r'`data/set/` 底下 ([\d,]+) 個檔案'), meta.get('sets'), meta.get('set_files'), len(sets), len(sizes['set'])))
ok('D the date the README gives for the data is the one in meta.json', bool(meta.get('updated')) and '人偶（%s 的版本）' % meta.get('updated') in cat_text, str(meta.get('updated')))
ok('D the README\'s two examples are in the files it names', '`st003` 在 `st-0.json`' in cat_text and '`75810-1` 在 `n-303.json`' in cat_text
   and 'st003' in load('fig/st-0.json')['figs'] and '75810-1' in load('set/n-303.json')['sets'] and load('set/n-303.json')['sets']['75810-1'].get('name') == 'The Upside Down')
ok('D every number is in the file the page would fetch for it, and is a number the page is willing to look up', not misfiled, '%d misplaced: %s' % (len(misfiled), ', '.join(misfiled[:5])))

# figures: the other numbers of that paragraph
no_year = sum(1 for f in figs.values() if not f.get('year'))
no_img = sum(1 for f in figs.values() if not f.get('img'))
longest = max(len(f.get('parts', [])) for f in figs.values())
ok('D figures: 346 without year and theme, none without a parts list, the longest list has 67 lines',
   no_year == num_after(r'個編號裡有 ([\d,]+) 個在套組目前的清單裡找不到') == sum(1 for f in figs.values() if not f.get('theme')) and not any(not f.get('parts') for f in figs.values()) and '全部都有零件清單' in cat_text
   and longest == num_after(r'零件清單最長的一款有 ([\d,]+) 行'), 'no year %d, longest %d' % (no_year, longest))
ok('D figures: "about 1,500" have no picture of the whole figure', abs(no_img - num_after(r'約 ([\d,]+) 個編號 Rebrickable 沒有附整隻人偶的圖片')) <= 50, str(no_img))

# sets: one BrickLink also numbers itself is shown under that number (its "bl", with Rebrickable's as "rb");
# where Rebrickable's number is free it is a second key for the same record
shown_bl = {k for k, v in sets.items() if v.get('bl') == k}
second = {k for k, v in sets.items() if 'bl' in v and v['bl'] != k}
first = {k: v for k, v in sets.items() if k not in second}
kept = num_after(r'Rebrickable 的 [\d,]+ 筆裡收了 ([\d,]+) 筆')
ok('D sets: the kept sets are all rows less the two groups left out, one of them without a number of its own',
   num_after(r'Rebrickable 的 ([\d,]+) 筆裡收了') - num_after(r'零件包的（([\d,]+) 筆）') - num_after(r'條碼數字的（([\d,]+) 筆）') == kept
   and kept - num_after(r'有 ([\d,]+) 個（`6-1`）號碼被別的套組佔用') == len(first), '%s kept, %d reachable' % (kept, len(first)))
ok('D sets: how many are under BrickLink\'s number, how many of them also under Rebrickable\'s and how many not; numbers in all',
   len(shown_bl) == num_after(r'有 ([\d,]+) 個套組 BrickLink 另外編了號碼') and len(second) == num_after(r'其中 ([\d,]+) 個兩個號碼都查得到')
   and len(shown_bl) - len(second) == num_after(r'其餘 ([\d,]+) 個的 Rebrickable 號碼在 BrickLink 是另一個套組') and len(sets) == num_after(r'可以查的編號共 ([\d,]+) 個') == len(first) + len(second),
   '%d shown under BrickLink\'s number, %d second numbers, %d numbers' % (len(shown_bl), len(second), len(sets)))
loose = [k for k, v in sets.items() if 'bl' in v and (sets.get(v['bl']) != v or ('rb' not in v) or v['rb'].lower() == v['bl'])]
ok('D sets: every "bl" leads to the very same entry and comes with Rebrickable\'s number', not loose and not any('rb' in v and 'bl' not in v for v in sets.values()), ', '.join(sorted(loose)[:6]))
ok('D sets: a second number never hides another set (the entry under Rebrickable\'s number is that set or another set with its own BrickLink number)',
   all(sets[v['rb'].lower()] == v or sets[v['rb'].lower()].get('bl', v['rb'].lower()) == v['rb'].lower() for k, v in sets.items() if k in shown_bl and v['rb'].lower() in sets))
ok('D sets: the README\'s examples (8804-10 is col04-10 under both numbers; 71037-1 is BrickLink\'s set, not the figure Rebrickable files there)',
   '`8804-10` 在 BrickLink 是 `col04-10`' in cat_text and sets.get('8804-10', {}).get('bl') == 'col04-10' and sets.get('col04-10') == sets.get('8804-10') and sets['col04-10'].get('rb') == '8804-10'
   and '（例如 `71037-1`）' in cat_text and sets['71037-1'].get('bl') == '71037-1' and sets['71037-1'].get('rb') == '71037-0' and sets['col24-1'].get('rb') == '71037-1' and sets['col24-1'] != sets['71037-1'])
with_figs = sum(1 for v in first.values() if v.get('figs'))
ok('D sets: how many have figures (a set stored under two numbers counts once)', with_figs == num_after(r'筆，其中 ([\d,]+) 個有人偶'),
   'README says %s; the files have %d sets with figures (%d when the %d second-number entries are counted again)' % (num_after(r'筆，其中 ([\d,]+) 個有人偶'), with_figs, sum(1 for v in sets.values() if v.get('figs')), len(second)))
nameless = sum(1 for v in first.values() for g in v.get('figs', []) if not g[0])
ok('D sets: figure rows without a BrickLink number (name only, not a link), each set counted once', nameless == num_after(r'有 ([\d,]+) 行人偶對不到 BrickLink 編號'), str(nameless))
twice = [k for k, v in first.items() if len([g[0] for g in v.get('figs', []) if g[0]]) != len({g[0] for g in v.get('figs', []) if g[0]})]
ok('D sets: a BrickLink figure number is listed once per set', not twice and '同一個 BrickLink 編號只列一行' in cat_text, ', '.join(twice[:5]))
gear = sum(1 for v in first.values() if re.match(r'(Gear|Books)\b', v.get('theme', '')))
ok('D sets: "about 2,600" of the kept entries are gear or books on Rebrickable', abs(gear - num_after(r'約有 ([\d,]+) 筆在 Rebrickable 屬於周邊或書')) <= 100, str(gear))
flagged = [st[0].lower() for f in figs.values() for st in f.get('sets', []) if len(st) > 4 and st[4] == 0]
unflagged = [st[0].lower() for f in figs.values() for st in f.get('sets', []) if not (len(st) > 4 and st[4] == 0)]
ok('D the 0 flag in a figure\'s set list marks exactly the sets that are not in the set files (789), so every in-page set link finds its set',
   len(flagged) == num_after(r'人偶的套組清單裡有 ([\d,]+) 筆是沒有收進來的') and not any(k in sets for k in flagged) and all(k in sets for k in unflagged), '%d flagged, %d of them present, %d unflagged missing' % (len(flagged), sum(1 for k in flagged if k in sets), sum(1 for k in unflagged if k not in sets)))
ok('D every figure a set lists by number is in the figure files, so every in-page figure link finds its figure', all(g[0] in figs for v in sets.values() for g in v.get('figs', []) if g[0]),
   ', '.join(sorted({g[0] for v in sets.values() for g in v.get('figs', []) if g[0] and g[0] not in figs})[:5]))
mib = lambda n: n / 1048576.0
ok('D sizes: the sizes the README gives for the figure files, the set files and the largest file are those of the files',
   abs(mib(sum(sizes['fig'])) - num_after(r'`data/fig/` 底下 [\d,]+ 個檔案（約 ([\d,]+) MB）')) < 0.5 and abs(mib(sum(sizes['set'])) - num_after(r'`data/set/` 底下 [\d,]+ 個檔案（約 ([\d,]+) MB）')) < 0.5
   and abs(max(sizes['fig'] + sizes['set']) / 1024.0 - num_after(r'最大的約 ([\d,]+) KB')) <= 10, '%.2f MB, %.2f MB, %.0f KB' % (mib(sum(sizes['fig'])), mib(sum(sizes['set'])), max(sizes['fig'] + sizes['set']) / 1024.0))

# the page and the build script use the same file rules and meta fields
ok('D build script and page: set files, their rule and the meta fields are on both sides', 'def set_shard_of(' in build and "'set_files'" in build and "'sets': total_sets" in build and 'function setShard(' in page and "dir: 'data/set/'" in page and 'num(m.sets) > 0' in page)

# README and page texts about the new behaviour
feat = section('功能')
ok('D README: no details window any more, the details are listed on the card', '零件清單視窗' not in readme and '按「零件清單」' not in readme and '卡片上直接列出年份、主題、編號（可一鍵複製）' in feat and '不用再點開別的視窗' in feat and '頁面上的零件清單視窗有註明來源' not in readme
   and '結果卡片的資料底下有註明來源和資料日期' in cat_text)
ok('D README: the number look-up is described, with its address form and its rules', '| 用編號查詢 |' in feat and '`#find=編號`' in feat and '少打補零的 `sw585` 也可以' in feat and '用編號查詢的規則' in cat_text and '沒寫 `-1` 會自動補上' in cat_text
   and '（用編號查詢的不算在內）' in feat)
ok('D page: the look-up form, its address and the texts the README quotes are there', 'id="formFind"' in page and 'id="findQ"' in page and "'#find='" in page and '看完整資料與開價' in page and '看完整資料與開價' in feat
   and '用編號查詢時先查這些檔案' in page and '用編號查詢時先查這些檔案' in cat_text and '打的字不會傳到別的網站' in page and '打的字不會傳到別的網站' in cat_text)
ok('D privacy: README and the about text both say that the pictures come straight from Rebrickable\'s image host', '`cdn.rebrickable.com`' in readme and '它看得到 IP 位址，以及畫面上是哪一款' in readme
   and '圖片直接向 Rebrickable 的圖片主機讀取' in page and '它看得到你的 IP 位址，以及畫面上是哪一款' in page)
ok('D README: near numbers, the 12 s limit and the limits of the price row are described', '只有一款就直接開，有好幾款就列出來讓人選' in cat_text and '等超過 12 秒算讀不到' in cat_text and 'CAT_TIMEOUT = 12000' in page
   and '套組只查四到七位數字的編號' in readme and '第一名是人偶，或是四到七位數字編號的套組時' in feat and '辨識出第一名或用編號查到一款之後' in readme)
left = [w for w in ('dlgInfo', '.facts', 'openInfo', 'lookUpFig', 'infoBody', 'infoRedraw', 'drawInfo', 'factsHtml', 'loadFig(', 'data-act="info"', "'info':") if w in page]
ok('D index.html has no leftover of the one-line row and the details window', not left, ', '.join(left))
ok('D index.html: the details block and its parts are present', all(w in page for w in ('function detailHtml(', 'function figDetail(', 'function setDetail(', 'function partsHtml(', 'function setsHtml(', 'class="detail"', 'data-act="info-retry"', 'data-act="copy"')))


# ---------------------------------------------------------------------------------------------------------------
# numbers and examples that nothing compared with the data, and the look-up order of the page
ok('D figure set links lead to the very set they name (same name and year under that key)',
   all(st[0].lower() in sets and sets[st[0].lower()].get('name', '')[:120].rstrip() == st[1] and sets[st[0].lower()].get('year') == st[2]
       for f in figs.values() for st in f.get('sets', []) if not (len(st) > 4 and st[4] == 0)),
   ', '.join('%s>%s' % (k, st[0]) for k, f in figs.items() for st in f.get('sets', []) if not (len(st) > 4 and st[4] == 0)
             and not (st[0].lower() in sets and sets[st[0].lower()].get('name', '')[:120].rstrip() == st[1] and sets[st[0].lower()].get('year') == st[2]))[:200])
pct = re.search(r'([\d,]+) 款人偶裡有 ([\d,]+) 款（約 (\d+)%）', readme)
ok('D "約 98%" is what the two numbers next to it give', bool(pct) and round(100.0 * int(pct.group(2).replace(',', '')) / int(pct.group(1).replace(',', ''))) == int(pct.group(3)), pct.group(0) if pct else '')
ex = re.search(r'`(sw\d+)` 只有 `(sw\d+[a-z])`～`(sw\d+[a-z])`', readme)
fam = sorted(k for k in figs if ex and re.match('^' + re.escape(ex.group(1)) + '[a-z]{1,3}$', k))
ok('D example: sw0001 itself is not a number, and the numbers that only add letters run from the first to the last one named', bool(ex) and ex.group(1) not in figs and len(fam) > 1 and fam[0] == ex.group(2) and fam[-1] == ex.group(3), ' '.join(fam))
ex = re.search(r'`(\d+)` 只有 `(\d+-\d+)`～`(\d+-\d+)`', readme)
fam = sorted((k for k in sets if ex and re.match('^' + re.escape(ex.group(1)) + r'-\d{1,3}$', k)), key=lambda k: int(k.split('-')[1]))
ok('D example: 8 without an ending is not a number, and its versions run from the first to the last one named', bool(ex) and ex.group(1) + '-1' not in sets and len(fam) > 1 and fam[0] == ex.group(2) and fam[-1] == ex.group(3), ' '.join(fam))
ex = re.search(r'同一個號碼的幾個版本（`(\d+-\d+)`、`(\d+-\d+)`）', readme)
ok('D example: the two versions named for the price look-up are both sets, of one number, and the page asks for that number without the ending',
   bool(ex) and ex.group(1) in sets and ex.group(2) in sets and ex.group(1) != ex.group(2) and ex.group(1).split('-')[0] == ex.group(2).split('-')[0]
   and r"/^(\d{4,7})(-\d{1,2})?$/.exec(it.id)" in page and re.match(r'^\d{4,7}-\d{1,2}$', ex.group(1)) is not None, ex.group(0) if ex else '')
ok('D README still says which set numbers are not priced, and its example of one is not a number the page would ask for',
   '套組只查四到七位數字的編號' in tw and '英文開頭的' in tw and '不查' in tw and '`col04-10`' in tw and 'col04-10' in sets and not re.match(r'^(\d{4,7})(-\d{1,2})?$', 'col04-10'))
unreach = num_after(r'有 ([\d,]+) 個（`6-1`）號碼被別的套組佔用')
stay = re.search(r'其中 ([\d,]+) 個留在自己的 Rebrickable 號碼底下', readme)
blx = sum(1 for k, v in first.items() if 'blx' in v)
if stay or blx:      # the build marks the sets that share BrickLink's number ("blx"): then the 92 can be counted from the files
    ok('D sets: the sets that share a BrickLink number are those marked in the files plus the one no number reaches',
       bool(stay) and blx == int(stay.group(1).replace(',', '')) and blx + unreach == num_after(r'另外有 ([\d,]+) 個套組在 Rebrickable 分成幾筆')
       and all(v['blx'] in sets and sets[v['blx']] is not v and 'bl' not in v for v in first.values() if 'blx' in v), '%d marked' % blx)


# the page's own order of look-up (findItem, figIds, setIds in index.html), replayed for every number in the files
def fig_ids(q):
    m = re.match(r'^([a-z]+)(\d+)([a-z]*)$', q)
    out = [q]
    if m:
        n = re.sub(r'^0+(?=\d)', '', m.group(2))
        for d in (n.rjust(3, '0'), n.rjust(4, '0'), n):
            v = m.group(1) + d + m.group(3)
            if v not in out:
                out.append(v)
    return out


plain_set_ids = "function setIds(q) { return /-\\d+$/.test(q) ? [q] : [q + '-1', q]; }" in page
fig_first_plain = "const tries = /^[a-z]+\\d/.test(q) && q.indexOf('-') < 0 ?" in page
fig_first_wide = "const tries = (/^[a-z]+\\d/.test(q) || !/\\d/.test(q)) && q.indexOf('-') < 0 ?" in page


def find(q):
    """('fig' or 'set', record) the page would open for this text, by exact number only (the near-number rule is not needed for a number that exists)."""
    fig_first = '-' not in q and (re.match(r'^[a-z]+\d', q) is not None or (fig_first_wide and not re.search(r'\d', q)))
    set_ids = [q] if re.search(r'-\d+$', q) else [q + '-1', q]
    order = [('fig', fig_ids(q)), ('set', set_ids)] if fig_first else [('set', set_ids), ('fig', fig_ids(q))]
    for kind, ids in order:
        for i in ids:
            if KEY_OK.match(i) and i in (figs if kind == 'fig' else sets):
                return kind, (figs if kind == 'fig' else sets)[i]
    return None, None


lost_f = [k for k, v in figs.items() if find(k) != ('fig', v)]
lost_s = [k for k, v in sets.items() if find(k) != ('set', v)]
ok('D look-up order: the rules this replay copies from the page are still the page\'s', plain_set_ids and (fig_first_plain or fig_first_wide))
ok('D look-up order: every set number opens its own set and every figure number its own figure', not lost_f and not lost_s,
   '%d figure numbers open something else: %s; %d set numbers: %s' % (len(lost_f), ', '.join(sorted(lost_f)[:5]), len(lost_s), ', '.join(sorted(lost_s)[:5])))

# ---------------------------------------------------------------------------------------------------------------
# more of what the README says, against the page and the files.
# Every check here was seen to fail on a changed copy of the README, the page or the data.
def has(*texts):
    """All of these exact pieces of the page's source are there."""
    return all(t in page for t in texts)


# --- sets that share BrickLink's number ("blx"): the 91, the row on the card, the link
shared_txt = re.search(r'另外有 ([\d,]+) 個套組在 Rebrickable 分成幾筆、BrickLink 只給一個號碼：其中 ([\d,]+) 個留在自己的 Rebrickable 號碼底下'
                       r'（卡片上另外列出 BrickLink 共用的那個號碼，到 BrickLink 的連結用的也是它），還有 ([\d,]+) 個（`([^`]+)`）號碼被別的套組佔用，查不到', readme)
marked = {k: v for k, v in sets.items() if 'blx' in v}
bad_blx = sorted(k for k, v in marked.items() if not (
    isinstance(v['blx'], str) and KEY_OK.match(v['blx']) and v['blx'] != k and 'bl' not in v and 'rb' not in v      # shown under its own number, which is Rebrickable's
    and v['blx'] in sets and sets[v['blx']] != v                                                                   # another set is stored under BrickLink's number
    and 'blx' not in sets[v['blx']] and sets[v['blx']].get('bl', v['blx']) == v['blx']))                          # ... and that one is shown under this very number
g = [int(x.replace(',', '')) for x in shared_txt.groups()[:3]] if shared_txt else [float('nan')] * 3
ok('D shared BrickLink numbers: the README\'s 91 are the records marked "blx" (92 with the one no number reaches); each names a number under which a different set is stored, never its own',
   bool(shared_txt) and len(marked) == g[1] and len(marked) + g[2] == g[0] and not bad_blx, '%d marked, README %s; wrong: %s' % (len(marked), g, ', '.join(bad_blx[:6])))
ok('D shared BrickLink numbers: the example the README gives for "no number reaches it" is a number that shows another set',
   bool(shared_txt) and shared_txt.group(4) in sets and sets[shared_txt.group(4)].get('bl') == shared_txt.group(4) and sets[shared_txt.group(4)].get('rb', '').lower() != shared_txt.group(4),
   json.dumps({k: sets.get(shared_txt.group(4), {}).get(k) for k in ('name', 'bl', 'rb')}, ensure_ascii=False) if shared_txt else '')
ok('D shared BrickLink numbers: the page keeps "blx", shows it as a row of its own and builds the BrickLink link of a typed look-up with it; the build writes it',
   has("blx: !KEY_OK.test(bl) && KEY_OK.test(blx) && blx !== id ? blx : '',",
       "(st.blx ? '<dt class=\"long\">BrickLink 編號</dt><dd class=\"long\"><span class=\"mono\">' + esc(st.blx) + '</span>（和別的套組共用）</dd>' : '')",
       "url: f.blx ? 'https://www.bricklink.com/v2/catalog/catalogitem.page?S=' + encodeURIComponent(f.blx) : ''")
   and "rec['blx'] = kept[sn]" in build)

# --- the one barcode-numbered set that is kept
bar_txt = re.search(r'條碼編號裡只有 BrickLink 給了一般套組編號的那 ([\d,]+) 筆有收（`([^`]+)`，在 BrickLink 是 `([^`]+)`）', readme)
bar_kept = sorted({(v.get('rb') or k).lower() for k, v in sets.items() if re.match(r'\d{8}', (v.get('rb') or k).lower())})
bar_keys = sorted(k for k in sets if re.match(r'\d{8}', k))
ok('D the kept barcode set: the README names it, the files hold it under BrickLink\'s ordinary number and under its own, and it is the only barcode number in the files',
   bool(bar_txt) and bar_kept == [bar_txt.group(2)] == bar_keys and len(bar_kept) == int(bar_txt.group(1).replace(',', ''))
   and sets[bar_txt.group(2)].get('bl') == bar_txt.group(3) and sets[bar_txt.group(2)].get('rb') == bar_txt.group(2) and sets.get(bar_txt.group(3)) == sets[bar_txt.group(2)]
   and re.match(r'^\d{1,7}-[1-9]\d?$', bar_txt.group(3)) is not None and "not any(re.match(r'\\d{1,7}-[1-9]\\d?$', b) for b in bls)" in build,
   'README: %s; barcode numbers in the files: %s; keys: %s' % (bar_txt.groups() if bar_txt else None, bar_kept[:4], bar_keys[:4]))

# --- where pictures come from (the two privacy bullets and the two paragraphs of the about text)
hosts_src = re.search(r'const IMG_HOSTS = \{([^}]*)\};', page)
img_hosts = set(re.findall(r"'([a-z0-9.-]+)':", hosts_src.group(1))) if hosts_src else set()
named = set(re.findall(r'`([a-z0-9-]+(?:\.[a-z0-9-]+)+)`', priv))
about = page[page.find('<div class="about">'):page.find('</form>', page.find('<div class="about">'))]
ok('D picture hosts: the hosts the page accepts (IMG_HOSTS) are exactly the ones the privacy section names; the about text says the same',
   bool(img_hosts) and img_hosts == named and '目前是 Google 的雲端儲存（`storage.googleapis.com`），程式也接受 BrickLink 的 `img.bricklink.com`' in priv
   and '目前是 Google 的雲端儲存 storage.googleapis.com，程式也接受 BrickLink 的 img.bricklink.com' in about and '直接向 Rebrickable 的圖片主機讀取' in about
   and all('辨識結果和其他候選的縮圖（加入收藏後，收藏裡用的也是同一張；從「搜尋」頁或用編號查到再加入的，收藏裡用的是 Rebrickable 的圖片，它沒有圖的人偶才用這裡的）是辨識服務給的網址' in x for x in (priv, about)),
   'page: %s; README: %s' % (' '.join(sorted(img_hosts)), ' '.join(sorted(named))))
ok('D picture hosts: catalogue pictures are always asked from cdn.rebrickable.com (mediaUrl in the page, IMG_BASE in the build), the only host the README names for them',
   has("function mediaUrl(p) { return typeof p === 'string' && /^[A-Za-z0-9._\\/-]{1,200}$/.test(p) && p.indexOf('..') < 0 ? imgUrl('https://cdn.rebrickable.com/media/' + p) : ''; }")
   and "IMG_BASE = 'https://cdn.rebrickable.com/media/'" in build and '（`cdn.rebrickable.com`）' in priv and 'cdn.rebrickable.com' in img_hosts)
img_lines = [l for l in page.split('\n') if '<img src=' in l]
ok('D pictures "不帶來源網址": every picture the page builds from an address carries referrerpolicy="no-referrer" (the history thumbnail is a data: address made on the device)',
   priv.count('不帶來源網址') == 2 and about.count('不帶來源網址') == 2 and len(img_lines) >= 2
   and all('referrerpolicy="no-referrer"' in l or ("esc(hst.thumb)" in l and "toDataURL('image/jpeg'" in page) for l in img_lines)
   and any('referrerpolicy="no-referrer"' in l and 'function thumbHtml' in page for l in img_lines), '%d lines build an <img>' % len(img_lines))

# --- the number row and the camera
ok('D camera: the number row is hidden while the camera is on, and the pill 關閉相機 inside the picture stops the camera',
   '相機開著的時候這一列會先收起來，按畫面上的「關閉相機」就會回來' in feat
   and has('<form class="find" id="formFind"', '<button class="cam-off" type="button" data-act="cam-stop">關閉相機</button>', '.stage[data-state="live"] .cam-off{display:inline-flex}',
           "$('#view-scan').classList.toggle('shooting', state === 'live');")
   and re.search(r'\.shooting \.find\{display:none\}', page) is not None and re.search(r'\.cam-off\{[^}]*display:none', page) is not None
   and re.search(r"'cam-stop': \(\) => \{[^\n]*stopCamera\(\);[^\n]*setStage\('idle'\);", page) is not None)

# --- numbers that differ only in the ending
near_cap = re.search(r'for \(const n of near\.slice\(0, (\d+)\)\)', page)
cap = int(near_cap.group(1)) if near_cap else 0
ok('D near numbers: the page lists each with its name and year, up to a limit, and says how many more there are',
   cap > 0 and has("out.near.push({ id: n.id, name: f ? f.name : '', year: f ? f.year : 0 });", 'out.more = Math.max(0, near.length - %d);' % cap,
                   "(c.nearMore ? '<p class=\"help\">另外還有 ' + c.nearMore + ' 款沒有列出，把編號打完整再查。</p>' : '')",
                   "'<li><a class=\"sl\" href=\"#find=' + encodeURIComponent(n.id) + '\"><span class=\"mono\">' + esc(n.id) + '</span>' + (n.name ? '　' + esc(n.name) : '') + (n.year ? '（' + n.year + '）' : '') + '</a></li>'",
                   "tail = kind === 'fig' ? /^[a-z]{1,3}$/ : /^-\\d{1,3}$/")
   and '人偶多一到三個字母' in cat_text and '套組是別的版本' in cat_text, 'limit %d' % cap)


def near_of(kind, q):
    """The numbers the page would list for q (nearIds in index.html): same file, q plus one to three letters (figures) or plus -n (sets)."""
    pool, rule, tail = (figs, fig_shard, r'[a-z]{1,3}') if kind == 'fig' else (sets, set_shard, r'-\d{1,3}')
    return sorted(k for k in pool if re.match('^' + re.escape(q) + tail + '$', k) and rule(k) == rule(q))


ex_f, ex_s = re.search(r'`(sw\d+)` 只有 `sw\d+[a-z]`～`sw\d+[a-z]`', readme), re.search(r'`(\d+)` 只有 `\d+-\d+`～`\d+-\d+`', readme)
fam_f, fam_s = near_of('fig', ex_f.group(1)) if ex_f else [], near_of('set', ex_s.group(1)) if ex_s else []
cut = sorted(q for q in {re.sub(r'-\d{1,3}$', '', k) for k in sets if re.search(r'-\d{1,3}$', k)} if q + '-1' not in sets and q not in sets and len(near_of('set', q)) > cap)
ok('D near numbers: the README\'s two examples are listed whole (not more than the page\'s limit) and every row has a name',
   cap > 0 and 1 < len(fam_f) <= cap and 1 < len(fam_s) <= cap and all(figs[k].get('name') for k in fam_f) and all(sets[k].get('name') for k in fam_s) and len(cut) <= 3,
   '%d and %d rows; set numbers whose list is cut at %d: %s' % (len(fam_f), len(fam_s), cap, ', '.join('%s (%d)' % (q, len(near_of('set', q))) for q in cut)))
wait_txt, wait_js = re.search(r'等超過 (\d+) 秒算讀不到，畫面上會有「再試一次」', cat_text), re.search(r'const CAT_TIMEOUT = (\d+);', page)
# the search lists are a third kind of data file that is waited for (sGet). The check still asks what it asked: every read of a data file runs
# under the one limit the README gives, and every place that can run into it offers 再試一次 - now three reads (a card's file, meta.json, a search
# list) and three places (the card, the number look-up, the search page: above the list and at its end).
data_reads = [l for l in page.split('\n') if 'fetch(' in l and ("fetch('data/" in l or 'fetch(K.dir' in l)]
ok('D the seconds the README gives for a data file are the page\'s limit, and every place that waits (card, look-up, search lists) offers 再試一次',
   bool(wait_txt) and bool(wait_js) and int(wait_txt.group(1)) * 1000 == int(wait_js.group(1)) and page.count('}, CAT_TIMEOUT);') == 3 == len(data_reads)
   and all('signal: ctl ? ctl.signal : undefined' in l for l in data_reads) and has("return fetch('data/browse/' + name + '.json', { credentials: 'omit', signal: ctl ? ctl.signal : undefined })")
   and has('data-act="find-retry">再試一次</button>', 'data-act="info-retry">再試一次</button>', 'data-act="s-retry" hidden>再試一次</button>', 'data-act="s-retry">再試一次</button>')
   # a search list is waited for as long as something keeps arriving (the limit starts again with every piece), and the README says so
   and has("const wait = () => { clearTimeout(timer); timer = setTimeout(() => { if (ctl) ctl.abort(); }, CAT_TIMEOUT); };", "if (got.done) break; wait();") and '停住 %s 秒才算讀不到' % wait_txt.group(1) in cat_text
   and '可以按「再試一次」' in cat_text,
   '%s s / %s ms, %d timers for %d reads of data files' % (wait_txt.group(1) if wait_txt else '?', wait_js.group(1) if wait_js else '?', page.count('}, CAT_TIMEOUT);'), len(data_reads)))

# --- what a candidate's name opens
ok('D candidates: the name of a figure or set opens its details in this page (#find=…), anything else links to BrickLink in a new tab; the old wording is gone',
   '會在這一頁列出它的完整資料' in feat and '才連到 BrickLink 的物品頁' in feat and '其他候選的名稱連到 BrickLink 的物品頁' not in readme
   and has("function catKind(it) { return catalog && it && (it.type === 'fig' || (it.type === 'set' && catalog.sets)) ? it.type : ''; }",
           "inApp = !!catKind(it) && KEY_OK.test(key);",
           "(inApp ? '<a href=\"#find=' + encodeURIComponent(key) + '\" style=\"color:inherit\">' + esc(it.name) + '<span class=\"sr-only\">（看完整資料）</span></a>'",
           ": u ? '<a href=\"' + esc(u) + '\" target=\"_blank\" rel=\"noopener noreferrer\" style=\"color:inherit\">' + esc(it.name) + ' ↗<span class=\"sr-only\">（在新分頁開啟 BrickLink）</span></a>' : esc(it.name))"))

# --- which numbers get a price row
fig_rx = re.search(r"if \(it\.type === 'fig'\) \{\s*const m = /\^\(\[a-z\]\{(\d+),(\d+)\}\)\(\\d\{(\d+),(\d+)\}\)\(\[a-z\]\?\)\$/i\.exec\(it\.id\);", page)
if fig_rx:
    a, b, c_, d = (int(x) for x in fig_rx.groups())
    shape = re.compile(r'^[a-z]{%d,%d}\d{%d,%d}[a-z]?$' % (a, b, c_, d))
    unpriced = [k for k in figs if not shape.match(k)]
    share = 100.0 * len(unpriced) / len(figs)
    long_prefix = sum(1 for k in unpriced if len(re.match(r'^[a-z]*', k).group(0)) > b)
    said = [int(x) for x in re.findall(r'編號樣式特殊的人偶（約 (\d+)%', feat) + re.findall(r'約 (\d+)% 的編號不是這個樣子', tw)]
    ex_un = re.findall(r'`([a-z0-9]+)`', (re.search(r'編號樣式特殊的人偶（[^）]*）', feat) or re.search('$', '')).group(0)) + \
        re.findall(r'`([a-z0-9]+)`', (re.search(r'多半是字首比較長的，例如[^）]*）', tw) or re.search('$', '')).group(0))
ok('D price row: the share of figure numbers that are not asked ("約 1%" twice), the shape the README describes and its examples are the page\'s rule applied to the files',
   bool(fig_rx) and len(said) == 2 and all(s == round(share) for s in said) and '「%d～%d 個英文字母加 %d～%d 位數字、後面最多再一個字母」' % (a, b, c_, d) in tw
   and len(ex_un) >= 3 and all(k in figs and not shape.match(k) for k in ex_un) and long_prefix * 2 > len(unpriced) and '多半是字首比較長的' in tw,
   ('%d of %d = %.2f%%, %d with a long prefix; README says %s; examples %s' % (len(unpriced), len(figs), share, long_prefix, said, ' '.join(ex_un))) if fig_rx else 'the rule is not where it was')
bl_txt = re.search(r'BrickLink 另外編的號碼如果也是四到七位數字（約 ([\d,]+) 個，例如 Rebrickable 的 `([^`]+)` 在 BrickLink 是 `([^`]+)`），查的是 BrickLink 的那個號碼', tw)
bl_priced = sum(1 for k in shown_bl if re.match(r'^\d{4,7}(-\d{1,2})?$', k))
ok('D price row: "約 180" sets are shown under a BrickLink number that is itself asked for, and the README\'s example is one of them',
   bool(bl_txt) and abs(bl_priced - int(bl_txt.group(1).replace(',', ''))) <= 10 and bl_txt.group(3) in shown_bl and re.match(r'^\d{4,7}(-\d{1,2})?$', bl_txt.group(3)) is not None
   and sets[bl_txt.group(3)].get('rb') == bl_txt.group(2) and sets.get(bl_txt.group(2).lower()) == sets[bl_txt.group(3)]
   and has("const m = /^(\\d{4,7})(-\\d{1,2})?$/.exec(it.id);", "c.items[0] = Object.assign({}, top, { id: f.id, url: '' });"), '%d; README %s' % (bl_priced, bl_txt.groups() if bl_txt else None))

# the kinds of set number that get no price row. Once the README names a fourth kind with an example, the example
# must be a set of that kind and the four kinds must cover every number the page does not ask for.
ex4 = re.search(r'以及連字號後面不是一兩位數字的（很少，例如 `([^`]+)`）', tw)
if ex4:
    shown_ids = {v['bl'] if 'bl' in v else k for k, v in sets.items()}
    unasked = [k for k in shown_ids if not re.match(r'^(\d{4,7})(-\d{1,2})?$', k)]

    def kind_of(k):
        head, _, tail = k.partition('-')
        return 1 if re.match(r'^[a-z]', k) else 2 if re.match(r'^\d{1,3}$', head) else 3 if re.search(r'[a-z.]', head) else 4 if re.match(r'^\d{4,7}$', head) and not re.match(r'^\d{1,2}$', tail) else 0
    kinds = [kind_of(k) for k in unasked]
    ok('D price row: every set number that is not asked is of one of the four kinds the README lists, the fourth kind is rare and the README\'s example is one of it',
       0 not in kinds and 0 < kinds.count(4) <= 50 and ex4.group(1) in shown_ids and kind_of(ex4.group(1)) == 4 and "const m = /^(\\d{4,7})(-\\d{1,2})?$/.exec(it.id);" in page,
       '%d not asked: %s; example %s' % (len(unasked), ', '.join('%d of kind %d' % (kinds.count(i), i) for i in (1, 2, 3, 4, 0)), ex4.group(1)))

# --- the lists on the card
shown_js, shown_txt = re.search(r'const SETS_SHOWN = (\d+);', page), re.search(r'超過 (\d+) 個時先列 (\d+) 個，按「再列出 N 個套組」列出其餘的', feat)
list_cap = re.search(r'const sets = \(Array\.isArray\(f\.sets\) \? f\.sets : \[\]\)\.slice\(0, (\d+)\)', page)
over = sorted(k for k, f in figs.items() if f.get('nsets', 0) > len(f.get('sets', [])))
ok('D a figure\'s sets: the README\'s "8 at first" is the page\'s number, and "the button lists the rest" is true of every figure (or the README says how many are listed at most)',
   bool(shown_js) and bool(shown_txt) and shown_txt.group(1) == shown_txt.group(2) == shown_js.group(1) and bool(list_cap) and "'sets': slist[:%s]" % list_cap.group(1) in build
   and has("data-act=\"sets-more\">再列出 ' + (f.sets.length - shown) + ' 個套組</button>") and (not over or re.search(r'最多列出? ?%s 個' % list_cap.group(1), feat) is not None),
   '%d figures are in more sets than the %s the files list: %s' % (len(over), list_cap.group(1) if list_cap else '?', ', '.join('%s (%d)' % (k, figs[k]['nsets']) for k in over[:5])))
ok('D a set\'s figures: "every figure in it" is true of every set (none has more rows than the files hold)',
   '裡面的每一款人偶' in feat and not any('nfigs' in v for v in sets.values()) and 'SET_FIGS_MAX = 100' in build, ', '.join(k for k, v in sets.items() if 'nfigs' in v)[:80])

# --- how many files a look-up reads; the two-minute rule of a typed look-up
ok('D files per look-up: the page answers from the first kind that has the number (one file), so the README does not say that a typed look-up usually reads one of each',
   has("if (f) return item(f, kind);", "if (!(ids[k] in KINDS[kind].known)) throw new Error('net');") and '網頁查一款通常只下載一個檔' in cat_text and '通常是人偶和套組各看一個' not in readme)
retry_js = re.search(r'TW_RETRY = (\d+) \* 60 \* 1000', page)
ok('D price query of a typed look-up: the page does not ask again for two minutes after a failure (twSkip), and the README says so where it says when a query is repeated',
   bool(retry_js) and has("function twSkip(c, q) { return !!c.typed && !!twFailed[q.key] && tick() - twFailed[q.key] < TW_RETRY; }")
   and re.search(r'(%s|%s) ?分鐘' % ('兩' if retry_js.group(1) == '2' else retry_js.group(1), retry_js.group(1)), tw.replace('30 分鐘', '')) is not None,
   'TW_RETRY %s min' % (retry_js.group(1) if retry_js else '?'))


# ---------------------------------------------------------------------------------------------------------------
# the search page. Its lists (data/browse), what the README says about them, about the page a visit starts on and about the bottom bar.
# Everything is read from the files in the repository. Every check here was seen to fail on a changed copy.
browse_dir = os.path.join(data_dir, 'browse')
b_names = sorted(os.listdir(browse_dir))
b_raw = {}
for name in b_names:
    with open(os.path.join(browse_dir, name), 'rb') as f:
        b_raw[name] = f.read()
b_size = {n: len(v) for n, v in b_raw.items()}
b_gz = {n: len(gzip.compress(v, 6)) for n, v in b_raw.items()}      # what a server that compresses sends, near enough (the build script measures the same way)
try:
    b_ix = json.loads(b_raw.get('index.json', b'null').decode('utf-8'))
except ValueError:
    b_ix = None
if not isinstance(b_ix, dict):
    b_ix = {}
KINDS = ('fig', 'set', 'part')
YEAR_COL = {'fig': 'year', 'set': 'year', 'part': 'y0'}
TABLES = {'fig': {'theme': 'themes'}, 'set': {'theme': 'themes'}, 'part': {'cat': 'cats'}}
b_rows, b_bad = {k: [] for k in KINDS}, []
for kind in KINDS:
    for entry in (b_ix.get(kind) or {}).get('files', []):
        fname = '%s-%s.json' % (kind, entry[0])
        try:
            body = json.loads(b_raw[fname].decode('utf-8'))
            cols = [c for c, v in body.items() if c not in ('themes', 'cats', 'cols')]
            n = len(body['id'])
            if n != entry[1] or any(not isinstance(body[c], list) or len(body[c]) != n for c in cols):
                b_bad.append(fname + ': columns of different length, or not the %s rows index.json gives' % entry[1])
                continue
            for i in range(n):
                row = {c: body[c][i] for c in cols}
                row['_file'] = entry[0]
                for c, table in TABLES[kind].items():
                    row[c] = body[table][row[c]]
                if kind == 'part':
                    row['col'] = [body['cols'][j] for j in row['col']]
                b_rows[kind].append(row)
        except (KeyError, IndexError, TypeError, ValueError) as e:
            b_bad.append('%s: %s %s' % (fname, type(e).__name__, e))
b_ids = {k: [r['id'] for r in b_rows[k]] for k in KINDS}


def b_n(kind):
    return (b_ix.get(kind) or {}).get('n')


def b_files(kind):
    return [e[0] for e in (b_ix.get(kind) or {}).get('files', [])]


def kind_names(kind):
    return ['%s-%s.json' % (kind, n) for n in b_files(kind)]


def browse_file(year, split):
    """The list file of a year, as the build script's browse_file() names it."""
    return '0' if not year else str(year) if year >= split else '%ds' % (year // 10 * 10)


lists_txt = re.search(r'人偶 ([\d,]+) 款，(\d+) 個檔，約 ([\d.]+) MB（壓縮後約 ([\d.]+) MB）；套組 ([\d,]+) 個，(\d+) 個檔，約 ([\d.]+) MB（約 ([\d.]+) MB）；'
                      r'零件 ([\d,]+) 種，(\d+) 個檔，約 ([\d.]+) MB（約 ([\d.]+) MB），最大的一個檔約 ([\d.]+) MB', cat_text)
said_lists = {k: dict(zip(('n', 'files', 'mb', 'gz'), (int(g[0].replace(',', '')), int(g[1]), float(g[2]), float(g[3]))))
              for k, g in zip(KINDS, (lists_txt.groups()[0:4], lists_txt.groups()[4:8], lists_txt.groups()[8:12]))} if lists_txt else {}
s_file = re.search(r'const S_FILE = /\^\(\\d\{4\}s\?\|0\)\$/;', page)
ok('D search lists: data/browse holds index.json and exactly the list files it names - the README\'s 74, and 22, 25 and 26 per kind - under names the page accepts',
   bool(lists_txt) and not b_bad and b_names == sorted(['index.json'] + [n for k in KINDS for n in kind_names(k)]) and len(b_names) == num_after(r'`data/browse/` 底下 ([\d,]+) 個檔案')
   and all(len(b_files(k)) == said_lists[k]['files'] == len(set(b_files(k))) for k in KINDS) and all(re.match(r'^(\d{4}s?|0)$', n) for k in KINDS for n in b_files(k))
   and bool(s_file) and b_ix.get('v') == 1 and has("if (!j || typeof j !== 'object' || j.v !== 1) return null;") and sorted(b_ix) == ['fig', 'part', 'set', 'v'],
   '%d files on disk; index.json names %s; README: %s in all, %s; %s' % (len(b_names), '+'.join(str(len(b_files(k))) for k in KINDS), num_after(r'`data/browse/` 底下 ([\d,]+) 個檔案'),
                                                                 '/'.join(str(said_lists[k]['files']) for k in KINDS) if said_lists else 'no sentence', '; '.join(b_bad[:3])))
ok('D search lists: the rows the README gives per kind (16,868 / 23,242 / 62,264) are index.json\'s and the rows the files hold, and no number is listed twice',
   bool(lists_txt) and all(said_lists[k]['n'] == b_n(k) == len(b_ids[k]) == len(set(b_ids[k])) for k in KINDS)
   and all(sum(e[1] for e in b_ix[k]['files']) == b_n(k) for k in KINDS) and len({i.lower() for i in b_ids['part']}) == len(b_ids['part']),      # the page compares part numbers without regard to case
   '; '.join('%s: README %s, index %s, files %d, different %d' % (k, said_lists.get(k, {}).get('n'), b_n(k), len(b_ids[k]), len(set(b_ids[k]))) for k in KINDS))
kind_mb = {k: mib(sum(b_size.get(n, 0) for n in kind_names(k))) for k in KINDS}
kind_gz = {k: mib(sum(b_gz.get(n, 0) for n in kind_names(k))) for k in KINDS}
biggest = max([b_size[n] for n in b_names if n != 'index.json'] or [0])
all_txt = re.search(r'`data/browse/` 底下 \d+ 個檔案，約 ([\d.]+) MB（傳輸時有壓縮，約 ([\d.]+) MB）。`index.json`（約 ([\d.]+) KB）是總表', cat_text)
again_txt = re.search(r'人偶約 ([\d.]+) MB、套組約 ([\d.]+) MB、零件約 ([\d.]+) MB（都是壓縮後）', cat_text)
ok('D search lists: the sizes the README gives - all of data/browse, compressed, index.json, each kind plain and compressed (stated twice), the largest file - are those of the files',
   bool(all_txt) and bool(lists_txt) and bool(again_txt) and abs(mib(sum(b_size.values())) - float(all_txt.group(1))) < 0.5 and abs(mib(sum(b_gz.values())) - float(all_txt.group(2))) < 0.1
   and abs(b_size.get('index.json', 0) / 1024.0 - float(all_txt.group(3))) <= 2 and all(abs(kind_mb[k] - said_lists[k]['mb']) < 0.1 and abs(kind_gz[k] - said_lists[k]['gz']) < 0.1 for k in KINDS)
   and [float(x) for x in again_txt.groups()] == [said_lists[k]['gz'] for k in KINDS] and abs(mib(biggest) - float(lists_txt.group(13))) < 0.1,
   'all %.2f MB, compressed %.2f MB, index.json %.1f KB; %s; largest %.2f MB' % (mib(sum(b_size.values())), mib(sum(b_gz.values())), b_size.get('index.json', 0) / 1024.0,
                                                                              ', '.join('%s %.2f (%.2f)' % (k, kind_mb[k], kind_gz[k]) for k in KINDS), mib(biggest)))
split_js = re.search(r'^BROWSE_SPLIT_YEAR = (\d+)\b', build, re.M)
split = int(split_js.group(1)) if split_js else 0
misplaced = [k + ':' + r['id'] for k in KINDS for r in b_rows[k] if browse_file(r[YEAR_COL[k]], split) != r['_file']]


def nat(v):
    return [(0, int(x), '') if x.isdigit() else (1, 0, x) for x in re.findall(r'[0-9]+|[^0-9]+', v)]


# inside a year sets and parts with a picture come before those without, figures do not; then the number, read as a number
bare = {'fig': lambda r: False, 'set': lambda r: not r['img'], 'part': lambda r: not r['ci'][0]}
inside_bad = {k: [b['id'] for a, b in zip(b_rows[k], b_rows[k][1:]) if a['_file'] == b['_file'] and a[YEAR_COL[k]] == b[YEAR_COL[k]]
                  and (bare[k](a), nat(a['id']), a['id']) > (bare[k](b), nat(b['id']), b['id'])] for k in KINDS}
ok('D search lists: inside a year the rows are in the order of their numbers, sets and parts without a picture after the others, as the README says',
   not any(inside_bad.values()) and '同一年裡照編號，套組和零件有圖的排在沒有圖的前面' in feat and any(bare['set'](r) for r in b_rows['set']) and any(bare['part'](r) for r in b_rows['part']),
   '; '.join('%s: %d out of place, e.g. %s' % (k, len(v), ' '.join(v[:4])) for k, v in inside_bad.items()))
order_bad = [k for k in KINDS if b_files(k) != sorted(b_files(k), key=lambda n: (n == '0', -int(n.rstrip('s'))))
             or any(a[YEAR_COL[k]] < b[YEAR_COL[k]] for a, b in zip(b_rows[k], b_rows[k][1:]) if a['_file'] == b['_file'])]
tally_bad = []
for k in KINDS:
    per_year = {}
    for r in b_rows[k]:
        per_year[r[YEAR_COL[k]]] = per_year.get(r[YEAR_COL[k]], 0) + 1
    if [[y, per_year[y]] for y in sorted(per_year) if y] != (b_ix.get(k) or {}).get('years') or per_year.get(0, 0) != (b_ix.get(k) or {}).get('none'):
        tally_bad.append(k)
ok('D search lists: one file per year from 2010 on, one per ten years before, one for rows without a year - every row is in the file of its year, newest first, and index.json counts the years right',
   split > 0 and '一年一個檔，%d 年以前十年一個檔，沒有年份的另外一個檔' % split in cat_text and "return str(year) if year >= BROWSE_SPLIT_YEAR else '%ds' % (year // 10 * 10)" in build
   and not misplaced and not order_bad and not tally_bad and all(b_rows[k] for k in KINDS)
   and (b_ix.get('fig') or {}).get('none') == no_year and '零件的年份是它第一次出現的那一年' in cat_text and all(r['y0'] <= r['y1'] and (r['y0'] == 0) == (r['y1'] == 0) for r in b_rows['part']),
   'split at %d; %d rows in the wrong file (%s); order wrong in: %s; years miscounted in: %s' % (split, len(misplaced), ', '.join(misplaced[:4]), ' '.join(order_bad), ' '.join(tally_bad)))

# --- the rows against what the cards show (data/fig, data/set)
fig_off = [r['id'] for r in b_rows['fig'] if r['id'] not in figs or figs[r['id']].get('name') != r['name'] or figs[r['id']].get('year', 0) != r['year'] or figs[r['id']].get('theme', '') != r['theme']
           or sum(p[2] for p in figs[r['id']].get('parts', [])) != r['np'] or figs[r['id']].get('nsets', 0) != r['ns'] or figs[r['id']].get('img', '') != r['img']]
ok('D figures in the search lists: every number of data/fig once, with the name, year, theme, picture, parts total and number of sets its card shows',
   set(b_ids['fig']) == set(figs) and len(b_ids['fig']) == len(figs) == meta.get('figs') and not fig_off, '%d rows, %d figures; %d rows differ: %s' % (len(b_ids['fig']), len(figs), len(fig_off), ', '.join(fig_off[:5])))
set_off = [r['id'] for r in b_rows['set'] if r['id'] not in first or sets[r['id']].get('name') != r['name'] or sets[r['id']].get('year', 0) != r['year'] or sets[r['id']].get('theme', '') != r['theme']
           or sets[r['id']].get('np', 0) != r['np'] or sets[r['id']].get('nfigs', len(sets[r['id']].get('figs', []))) != r['nf'] or sets[r['id']].get('img', '') != r['img']
           or (r['alt'] and (r['alt'] not in second or sets[r['alt']] != sets[r['id']]))]
# 23,243 or 23,242? Both. 23,243 Rebrickable rows are kept (29,015 less the 4,150 and the 1,622 left out); one of them (6-1) has its number taken by
# another set and can be reached under no number, so the files hold 23,242 different sets, each under the number that shows it (plus 1,125 second
# numbers for the same set). The search page lists what a number reaches: 23,242, once each, the second number as "alt".
ok('D sets: the README\'s 23,243 kept and 23,242 listed differ by the one set no number reaches (6-1); the search lists hold each reachable set once, under the number that shows it, with its second number',
   kept - unreach == said_lists.get('set', {}).get('n') == b_n('set') == len(first) and unreach == 1 and set(b_ids['set']) == set(first) and not set_off
   and {r['alt'] for r in b_rows['set'] if r['alt']} == second and len([r for r in b_rows['set'] if r['alt']]) == len(second) and len(sets) == len(first) + len(second),
   'README: %s kept, %s out of reach, %s listed; files: %d sets under %d numbers; lists: %d rows, %d with a second number; %d rows differ: %s'
   % (kept, unreach, said_lists.get('set', {}).get('n'), len(first), len(sets), len(b_ids['set']), len([r for r in b_rows['set'] if r['alt']]), len(set_off), ', '.join(set_off[:5])))
part_ok = re.search(r"^PART_OK = r'(\^[^']+\$)'", build, re.M)
fig_part_nums = {p[0] for f in figs.values() for p in f.get('parts', [])}
split_txt = re.search(r'其中 ([\d,]+) 種在這個網站列出的套組或人偶裡，其餘 ([\d,]+) 種只出現在沒有收進來的那些（周邊、書、只有條碼編號的）裡', cat_text)
listed_no, unlisted_no = (int(x.replace(',', '')) for x in split_txt.groups()) if split_txt else (float('nan'), float('nan'))
ok('D parts: the two numbers the README splits the parts into add up to all of them', listed_no + unlisted_no == len(b_ids['part']), '%s + %s, %d in the lists' % (listed_no, unlisted_no, len(b_ids['part'])))
tallies = {'themes': {}, 'cats': {}, 'colors': {}}
for k in ('fig', 'set'):
    tallies[k] = {}
    for r in b_rows[k]:
        if r['theme']:
            tallies[k][r['theme']] = tallies[k].get(r['theme'], 0) + 1
for r in b_rows['part']:
    if r['cat']:
        tallies['cats'][r['cat']] = tallies['cats'].get(r['cat'], 0) + 1
    for c in r['col']:
        tallies['colors'][c[0]] = tallies['colors'].get(c[0], 0) + 1
ok('D parts in the search lists: 62,264 (said twice), one row per part number with at least one colour and a picture code per colour; every part of every figure\'s list is among them',
   num_after(r'：([\d,]+) 筆是 Rebrickable 的零件編號裡') == said_lists.get('part', {}).get('n') == len(b_ids['part']) and bool(part_ok) and all(re.match(part_ok.group(1), i) for i in b_ids['part'])
   and "const S_PART = /%s/;" % part_ok.group(1) in page and all(r['col'] and len(r['col']) == len(r['ci']) for r in b_rows['part']) and fig_part_nums <= set(b_ids['part'])
   and '零件是一種形狀（加上印刷圖案）一筆，不是一個顏色一筆' in cat_text,
   '%d parts; %d part numbers in the figures\' lists, %d of them not listed' % (len(b_ids['part']), len(fig_part_nums), len(fig_part_nums - set(b_ids['part']))))
ok('D index.json: the counts beside the chips (themes of figures and sets, categories and colours of parts) are those of the rows',
   all(sorted(tallies[k].items()) == sorted((t[0], t[1]) for t in (b_ix.get(k) or {}).get('themes', [])) for k in ('fig', 'set'))
   and sorted(tallies['cats'].items()) == sorted((t[0], t[1]) for t in (b_ix.get('part') or {}).get('cats', []))
   and sorted(tallies['colors'].items()) == sorted((t[0], t[3]) for t in (b_ix.get('part') or {}).get('colors', [])) and len(tallies['colors']) > 100,
   '%d / %d themes, %d categories, %d colours' % (len(tallies['fig']), len(tallies['set']), len(tallies['cats']), len(tallies['colors'])))

# --- what the page does with them
page_js, at_once = re.search(r'^const S_PAGE = (\d+);', page, re.M), re.search(r'while \(sea\.busy < (\d+) && sea\.queue\.length\)', page)
s_page = int(page_js.group(1)) if page_js else 0
first_two = b_gz.get('index.json', 0) + b_gz.get(kind_names('fig')[0] if b_files('fig') else '', 0)
ok('D a visit to the bare address: the README\'s "總表和最新那一年的人偶清單（兩個檔壓縮後共約 32 KB）" - the first figure list alone fills the first 500, and the two files are that size',
   s_page > 0 and bool(b_files('fig')) and b_ix['fig']['files'][0][1] >= s_page and b_files('fig')[0] == str(max(r['year'] for r in b_rows['fig']))
   and abs(first_two / 1024.0 - num_after(r'兩個檔壓縮後共約 ([\d,]+) KB', cat_text)) <= 2 and has("kind: 'fig', q: '', grid: true,", "sort: 'year', flip: false, limit: S_PAGE,")
   and '到第一次打開搜尋頁才讀' in cat_text,
   'index.json + fig-%s.json: %.1f KB compressed; the list has %s rows, the page draws %d at a time' % (b_files('fig')[0] if b_files('fig') else '?', first_two / 1024.0, b_ix['fig']['files'][0][1] if b_files('fig') else '?', s_page))
quoted = re.search(r'例如「前 ([\d,]+) 筆，共 ([\d,]+) 款」', feat)
use_txt = re.search(r'照一張 (\d+)～(\d+) KB 算，把一次列出的 ([\d,]+) 格全部捲過大約是 (\d+)～(\d+) MB', priv)
ok('D page and README: 500 at a time, four files at once, the note beside the first heading, the small pictures and the arithmetic about mobile data',
   s_page > 0 and '一次列 %d 款，按「顯示更多」接著列' % s_page in feat and bool(at_once) and at_once.group(1) == '4' and '一次最多四個' in cat_text
   and bool(quoted) and int(quoted.group(1).replace(',', '')) == s_page and int(quoted.group(2).replace(',', '')) == b_n('fig')
   and has("const sum = '共 ' + N(R.total) + ' 款', cutOff", "data-act=\"s-page\">顯示更多（還有 ' + N(rest) + ' 款）</button>")
   and has("function thumbUrl(p) { const u = mediaUrl(p); return u && p.indexOf('parts/elements/') !== 0 ? mediaUrl('thumbs/' + p + '/250x250p.jpg') || u : u; }") and '寬高 250 px 以內' in cat_text
   and bool(use_txt) and int(use_txt.group(3).replace(',', '')) == s_page and [round(s_page * int(use_txt.group(i)) / 1000.0) for i in (1, 2)] == [int(use_txt.group(4)), int(use_txt.group(5))],
   'S_PAGE %s, %s at once, quoted %s, data use %s' % (s_page, at_once.group(1) if at_once else '?', quoted.groups() if quoted else None, use_txt.groups() if use_txt else None))
zh_src = re.search(r'const S_ZH = \[(.*?)\n\]\.sort', page, re.S)
zh_names = re.findall(r"\['([^']+)', '([^']+)'\]", zh_src.group(1)) if zh_src else []
seen_n = re.search(r'^const S_SEEN = (\d+);', page, re.M)
ok('D last review: the README\'s number of Chinese names is the page\'s (each once), the examples are among them, and the number of results from which 名稱相符 is put in front is the page\'s',
   len(zh_names) > 100 and len(set(z for z, e in zh_names)) == len(zh_names) and '共 %d 個）會換成目錄的英文再找' % len(zh_names) in feat and all(any(z == w for z, e in zh_names) for w in ('星際大戰', '哈利波特', '麥塊', '黑武士', '頭盔'))
   and bool(seen_n) and '結果超過 %s 款' % seen_n.group(1) in feat and "label: '名稱相符'" in page, '%d names, from %s results on' % (len(zh_names), seen_n.group(1) if seen_n else '?'))
sorts_src = re.search(r'const S_SORTS = \{(.*?)\n\};', page, re.S)
sorts = {m.group(1): re.findall(r"\['[a-z]+', '([^']+)'\]", m.group(2)) for m in re.finditer(r'^\s*(fig|set|part): \[(.*)\],?$', sorts_src.group(1) if sorts_src else '', re.M)}
sort_txt = re.search(r'人偶可以依([^，]+)，套組可以依([^，]+)，零件可以依([^，]+)，每一種都能反過來排', feat)
said_sorts = {k: sort_txt.group(i + 1).split('、') for i, k in enumerate(KINDS)} if sort_txt else {}
ok('D sorting: the orders the README gives for each kind are the page\'s, all of them and in the order of the menu; no order by price; the direction button is there',
   len(sorts) == 3 and said_sorts == sorts and [s[0] for s in sorts.values()] == ['年份'] * 3 and not re.search(r'價|price', sorts_src.group(1), re.I)
   and all(('已有零件數' in sorts[k]) == (k == 'fig') for k in KINDS) and '「已有零件數」只有人偶有' in cat_text and '**不能依價格排序**' in cat_text and 'data-act="s-dir"' in page,
   '; '.join('%s: %s' % (k, ' '.join(v)) for k, v in sorts.items()))
ok('D texts the README quotes from the search page are the page\'s',
   has('placeholder="搜尋名稱或編號" aria-label="用名稱或編號搜尋目錄">', 'data-act="s-filters" aria-label="篩選" aria-expanded="true"', '<span class="b">清除</span>', "(current.viaRow === 'search' ? '回到搜尋' : '回到收藏')",
       "href=\"#search=' + encodeURIComponent(q) + '\">到「搜尋」用名稱找</a>", "$('span', scope).textContent = sea.owned ? '收藏' : '目錄';")
   and all(t in feat for t in ('「目錄 ⇄」', '「收藏 ⇄」', '「篩選」', '「清除」（只清那一列）', '「顯示更多」', '「回到搜尋」', '「到『搜尋』用名稱找」')))

# --- the page a visit starts on, the bottom bar, the scan button
intro = feat[:feat.find('\n|')]      # the paragraphs under the heading 功能, above the table
bar_src = page[page.find('<nav class="tabbar"'):page.find('</nav>', page.find('<nav class="tabbar"'))]
bar = re.findall(r'<li><a (?:class="([a-z]+)" )?href="#([a-z]+)" data-tab="([a-z]+)"((?: [a-z-]+="[^"]*")*)><svg [^>]*aria-hidden="true">.*?</svg>([^<]*)</a></li>', bar_src)
views_js = re.search(r'const VIEWS = \{([^}]*)\};', page)
views = dict(re.findall(r"(\w+): '([^']+)'", views_js.group(1))) if views_js else {}
try:
    manifest = json.loads(read('manifest.webmanifest'))
except ValueError:
    manifest = {}
ok('D start page: "打開網址先看到的是「搜尋」頁" - the page as it is sent, the view it starts in, what an address without # or with an unknown # opens, and the manifest',
   '打開網址先看到的是「搜尋」頁（以前是掃描頁）' in intro and '| 搜尋 | 網站一打開就是這一頁。' in feat and '打開後是「搜尋」頁' in section('在手機上使用')
   and has('<section id="view-scan" hidden>', '<section id="view-search">', '<h1 id="viewTitle" tabindex="-1">搜尋</h1>', "let view = 'search';", "const next = own(VIEWS, v) ? v : 'search',")
   and len(re.findall(r'<section id="view-[a-z]+"', page)) == 5 == len(re.findall(r'<section id="view-[a-z]+" hidden>', page)) + 1 and views.get('search') == '搜尋' and views.get('scan') == '掃描' and len(views) == 5
   and manifest.get('start_url') == './' and 'shortcuts' not in manifest and manifest.get('description', '').startswith('搜尋'),
   'views: %s; manifest: %s' % (' '.join(views), manifest.get('start_url')))
ok('D bottom bar: the order the README gives - 紀錄, 統計, the round camera button, 收藏, 搜尋 - is the page\'s; the middle one is the link to #scan, named 掃描 for screen readers, without visible text',
   '分頁列由左到右是「紀錄」「統計」、中間一顆凸出來的圓形相機按鈕、「收藏」「搜尋」' in intro and len(bar) == 5 == bar_src.count('<li>')
   and [b[2] for b in bar] == ['history', 'stats', 'scan', 'collection', 'search'] and [b[1] for b in bar] == [b[2] for b in bar] and [b[4] for b in bar] == ['紀錄', '統計', '', '收藏', '搜尋']
   and [b[0] for b in bar] == ['', '', 'scan', '', ''] and [b[3] for b in bar] == ['', '', ' data-act="scan-tab" aria-label="掃描"', '', ' data-act="search-tab" aria-current="page"'] and all(views.get(b[2]) == (b[4] or '掃描') for b in bar)
   and has('.tabbar ul{list-style:none; margin:0 auto; padding:0; display:grid; grid-template-columns:repeat(5,1fr); max-width:720px}') and re.search(r'\.tabbar a\.scan\{[^}]*border-radius:50%', page) is not None,
   ' · '.join('%s%s' % (b[4] or '(' + b[2] + ')', '' if b[1] == b[2] else '!') for b in bar))
# one press ends at the viewfinder unless a photo is on the scan page; the camera is started inside the tap, never by the page change
scan_act = (re.search(r"^  'scan-tab': .*?^  \},$", page, re.M | re.S) or re.search('$', '')).group(0)
route_src = (re.search(r'^function route\(\) \{.*?^\}$', page, re.M | re.S) or re.search('$', '')).group(0)
ok('D scan button: as the README says, one press shows the scan page and starts the camera, except when a scanned photo is there; the start is made in the tap itself, once, and an address, the back button or another link never start it',
   all(t in intro for t in ('從哪一頁都是按一下就能拍', '掃描頁上有掃描的照片（辨識中、有結果或正在框選）時，只是換到掃描頁，要再拍就按「再拍一張」', '其他時候，包括正在看用編號查到的資料，都會直接開相機',
                            '照網址（`#scan`）、返回鍵或其他連結（「回到掃描」「去掃描」）到掃描頁的，不會自己開相機')) and '再按一次' not in intro
   and 'if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey' in scan_act and 'parked' in scan_act and '!current.typed' in scan_act and scan_act.count('startCamera()') == 1 and 'route();' in scan_act
   and len(route_src) > 500 and 'startCamera(' not in route_src and 'camNext' not in page and 'scanEmpty' not in page
   and page.count('data-act="scan-tab"') == 1 and page.count("'scan-tab':") == 1, scan_act[:300].replace('\n', ' '))

# --- the build script's guard for the parts (meta.json has no line for them: the number before is read from the search lists' own index)
min_parts = re.search(r'^MIN_PARTS = (\d+)\b', build, re.M)
ok('D build script: a result with far fewer parts than before, or than MIN_PARTS, is not written - the guard reads the number before from data/browse/index.json, and the lists as they are pass it',
   bool(min_parts) and "(len(part_rows) < max(MIN_PARTS, parts_before * 0.9), '%d parts in the search lists, %d before' % (len(part_rows), parts_before))" in build
   and "with open(os.path.join(OUT_DIR, 'browse', 'index.json'), encoding='utf-8') as f:\n            parts_before = whole(json.load(f)['part']['n'])" in build and "if thin and not FORCE:" in build
   and isinstance(b_n('part'), int) and len(fig_part_nums) < int(min_parts.group(1)) < b_n('part') * 0.9 and '加上 `FORCE=1` 再跑' in cat_text
   and '（人偶、套組或零件比上一版少一成以上，零件不到 {:,} 種，或有很多款突然沒有零件、沒有套組、沒有主題或分類）'.format(int(min_parts.group(1))) in cat_text
   and all(w in build for w in ("(no_theme > total * 0.05,", "(sets_no_theme > len(set_rows) * 0.05,", "(parts_no_cat > len(part_rows) * 0.05,")),
   'MIN_PARTS %s; %s parts listed now; the figures\' own lists hold %d' % (min_parts.group(1) if min_parts else '?', b_n('part'), len(fig_part_nums)))

# --- sentences that are no longer true must be gone, and the texts that say the same thing in several places agree
wrong = [w for w in ('自己不存型錄', '零件編號和名稱不能查。', '以前要打開搜尋頁才會', '要拍就再按一次', '三類一起算', '這些檢查還沒有併進', '用編號查到時會顯示佔位圖示') if w in readme]
ok('D README: none of the sentences that are no longer true is left', not wrong, ' | '.join(wrong))
said_when = {'settings help': (re.search(r'id="sTwHelp">([^<]*)', page) or [0, ''])[1], 'about text': (re.search(r'<p>台灣賣場的開價來自 .*?</p>', page) or [''])[0],
             'README, when it asks': (re.search(r'會查的時機：[^；]*', tw) or [''])[0], 'README, privacy': (re.search(r'^- 「顯示台灣賣場的開價」開著時.*$', priv, re.M) or [''])[0]}
ok('D BigGo: each of the four texts that say when a number is sent there names the search page', all('「搜尋」頁' in v and '點開一款' in v for v in said_when.values()), ', '.join(k for k, v in said_when.items() if '「搜尋」頁' not in v))
about_site = (re.search(r'<meta name="description" content="([^"]*)">', page) or [0, ''])[1]
ok('D one description of the site: the meta tag, the manifest and the README\'s first line', len(about_site) > 20 and manifest.get('description') == about_site and ('\n' + about_site) in readme[:400], about_site)
needed = {m.group(1): re.findall(r"'([a-z_]+)'", m.group(2)) for m in re.finditer(r"^    '([a-z_]+)': \[([^\]]*)\],$", build, re.M)}
reads = set(re.findall(r"(?:\.get\('|\[')([a-z_]+)'", build))
ok('D build script: every column it reads by name is in the list of columns that must be there', len(needed) == 10 and 'rgb' in needed.get('colors', []) and all(c in sum(needed.values(), []) for c in ('rgb', 'year', 'theme_id', 'num_parts', 'img_url', 'is_spare', 'parent_id', 'part_cat_id', 'version', 'ext_id', 'ext_system') if c in reads) and 'rgb' in reads,
   json.dumps(needed.get('colors')))
ok('D README: which addresses ask an outside host at once, and whose picture the collection keeps',
   '直接開 `#scan`、`#stats`、`#history` 就不會。直接開 `#find=編號` 會讀那一款的圖片，編號也會送到 BigGo；直接開 `#collection` 會讀收藏裡各項的縮圖。' in priv
   and all('從「搜尋」頁或用編號查到再加入的，收藏裡用的是 Rebrickable 的圖片，它沒有圖的人偶才用這裡的' in x for x in (priv, about)))
tests = section('測試狀況')
ok('D README: the state of the tests says that the search page has not been tried on a phone or in Safari', '也還沒有在實機和 Safari 上試過' in tests and 'WebKit' in tests)

# --- "自動檢查 N 項全數通過", against the logs of a full run of the 22 suites (only when asked: the logs are not part of the repository)
if os.environ.get('SUITE_LOGS'):
    logs = sorted(glob.glob(os.environ['SUITE_LOGS'] + '_test*.log'))
    passed = failed = 0
    unfinished = []
    for path in logs:
        with open(path, encoding='utf-8', errors='replace') as f:
            lines = f.read().split('\n')
        passed += sum(1 for l in lines if l.startswith('PASS'))
        failed += sum(1 for l in lines if l.startswith('FAIL'))
        if 'exit 0' not in lines[-2:] or any(l.startswith('CRASH') for l in lines):
            unfinished.append(os.path.basename(path))
    ok('D the README\'s "自動檢查 N 項全數通過" is the number of checks in the last full run of the 22 suites, and all of them passed',
       len(logs) == 22 and not unfinished and failed == 0 and passed == num_after(r'自動檢查 ([\d,]+) 項全數通過', section('測試狀況')),
       '%d logs, %d passed, %d failed, README says %s; not finished: %s' % (len(logs), passed, failed, num_after(r'自動檢查 ([\d,]+) 項全數通過', section('測試狀況')), ' '.join(unfinished)))


# the numbers only the downloads can give: python3 -I check_docs.py <repo> <folder with the ten .csv.gz files>
if len(sys.argv) > 2:
    import csv
    import shutil
    import subprocess
    import tempfile
    dl = sys.argv[2]

    def rows(name):
        with gzip.open(os.path.join(dl, name + '.csv.gz'), 'rt', encoding='utf-8', newline='') as f:
            return list(csv.DictReader(f))

    known = {r['fig_num'] for r in rows('minifigs')}
    set_rows = rows('sets')
    set_nums = {r['set_num'] for r in set_rows}
    cands = {}
    for r in rows('set_mappings'):
        ext = (r.get('ext_id') or '').strip().lower()
        if (r.get('ext_system') or '').strip().upper() in ('BL', 'BRICKLINK') and (r.get('set_num') or '').strip() in known and KEY_OK.match(ext):
            cands.setdefault(ext, set()).add(r['set_num'].strip())
    mapped = set().union(*cands.values())
    ok('D downloads: how many figures there are, how many have a BrickLink number, how many numbers, how many numbers are shared',
       len(known) == num_after(r'([\d,]+) 款人偶裡有') and len(mapped) == num_after(r'款人偶裡有 ([\d,]+) 款') and len(cands) == len(figs) == num_after(r'共 ([\d,]+) 個編號')
       and sum(1 for v in cands.values() if len(v) > 1) == num_after(r'有 ([\d,]+) 個編號各有兩三款人偶共用'),
       '%d figures, %d mapped, %d numbers, %d shared' % (len(known), len(mapped), len(cands), sum(1 for v in cands.values() if len(v) > 1)))
    inv = rows('inventories')
    inv_set = {r['id']: r['set_num'] for r in inv}
    newest = {}
    for r in inv:
        v = int(float(r.get('version') or 1))
        if r['set_num'] not in newest or v > newest[r['set_num']][0]:
            newest[r['set_num']] = (v, r['id'])
    newest_ids = {v[1] for v in newest.values()}
    now, ever = set(), set()
    for r in rows('inventory_minifigs'):
        if inv_set.get(r['inventory_id']) in set_nums:
            ever.add(r['fig_num'])
            if r['inventory_id'] in newest_ids:
                now.add(r['fig_num'])
    old_only = sum(1 for e, fs in cands.items() if not (fs & now) and (fs & ever))
    ok('D downloads: how many of the numbers without a set are in an old version of a set\'s list', old_only == num_after(r'其中 ([\d,]+) 個其實只出現在套組的舊版清單裡'), str(old_only))
    size = sum(os.path.getsize(os.path.join(dl, n)) for n in os.listdir(dl) if n.endswith('.csv.gz')) / 1e6
    ok('D downloads: about 17 MB', abs(size - num_after(r'會下載約 ([\d,]+) MB')) < 1.5, '%.1f MB' % size)
    # what the build itself reports for these files (nothing is written: DRY_RUN)
    env = dict(os.environ, OFFLINE='1', DRY_RUN='1', DOWNLOAD_DIR=dl, OUT_DIR=data_dir)
    out = subprocess.run([sys.executable, '-I', '-B', os.path.join(root, 'tools', 'build_catalog.py')], env=env, capture_output=True, text=True).stdout
    m_sets = re.search(r'^sets: (\d+) in (\d+) files \((\d+) of them a second number for the same set\); left out: (\{.*\})$', out, re.M)
    left = json.loads(m_sets.group(4)) if m_sets else {}
    m_share = re.search(r'^(\d+) sets share their BrickLink number', out, re.M)
    ok('D downloads: the build reports the README\'s numbers for the sets (all, left out as not a set, left out as a barcode, sharing a number, numbers, files)',
       bool(m_sets) and bool(m_share) and len(set_rows) == num_after(r'Rebrickable 的 ([\d,]+) 筆裡收了') and left.get('not a set on BrickLink') == num_after(r'零件包的（([\d,]+) 筆）')
       and left.get('barcode') == num_after(r'條碼數字的（([\d,]+) 筆）') and int(m_share.group(1)) == num_after(r'另外有 ([\d,]+) 個套組在 Rebrickable 分成幾筆')
       and int(m_sets.group(1)) == len(sets) and int(m_sets.group(2)) == len(sizes['set']) and 'DRY_RUN: nothing written.' in out,
       '%d rows, %s, %s sharing; build: %s' % (len(set_rows), json.dumps(left, sort_keys=True), m_share.group(1) if m_share else '?', m_sets.group(0)[:80] if m_sets else out[-200:].replace('\n', ' ')))

    # the barcode rule and the rule about left-out sets, from the downloads
    bl_of = {}
    for r in rows('set_mappings'):
        if (r.get('ext_system') or '').strip().upper() in ('BL', 'BRICKLINK') and (r.get('set_num') or '').strip() in set_nums:
            bl_of.setdefault(r['set_num'].strip(), set()).add((r.get('ext_id') or '').strip().lower())
    plain_bar = sorted((sn.lower(), b) for sn, bs in bl_of.items() if re.match(r'\d{8}', sn) for b in bs if re.match(r'^\d{1,7}-[1-9]\d?$', b))
    ok('D downloads: exactly one barcode-numbered row has an ordinary BrickLink set number, and it is the README\'s example',
       bool(bar_txt) and plain_bar == [(bar_txt.group(2), bar_txt.group(3))], str(plain_bar[:4]))
    stored = {(v.get('rb') or k).lower() for k, v in sets.items()}      # Rebrickable's number of every set that is in the files
    unreached = {shared_txt.group(4)} if shared_txt else set()          # kept, but under no number (the README says which)
    taken = sorted('%s (of %s)' % (b, sn) for sn, bs in bl_of.items() if sn.lower() not in stored and sn.lower() not in unreached for b in bs if re.search(r'-\d+$', b) and b in sets)
    ok('D downloads: no BrickLink number of a set that is left out leads to another set', not taken and len(stored) + len(unreached) == kept, ', '.join(taken[:6]))
    q_only = sorted(sn.lower() for sn, bs in bl_of.items() if not any(re.search(r'[a-z0-9]', b) for b in bs))
    ok('D downloads: a set whose only BrickLink id is "?" is kept under its own number, without a BrickLink number of its own',
       all(k in sets and 'bl' not in sets[k] and 'blx' not in sets[k] for k in q_only) and '?' not in sets and "if re.search(r'[a-z0-9]', b)" in build, ', '.join(q_only[:5]))

    # the search lists, from the downloads
    built = {m.group(1): (int(m.group(2)), int(m.group(3)), float(m.group(4)), float(m.group(5)))
             for m in re.finditer(r'^search lists, (fig|set|part): (\d+) rows in (\d+) files, ([\d.]+) MB \(([\d.]+) MB when sent compressed\)', out, re.M)}
    ok('D downloads: the build reports the README\'s rows, files and sizes (plain and compressed) for the three search lists, leaves no part out and finds no two part numbers that differ only in case',
       len(built) == 3 and bool(said_lists) and all(built[k] == (said_lists[k]['n'], said_lists[k]['files'], said_lists[k]['mb'], said_lists[k]['gz']) for k in KINDS)
       and re.search(r'^parts left out of the search lists \(odd number, not in parts\.csv, or no known colour\): 0$', out, re.M) is not None
       and re.search(r'^part numbers that differ from another one only in upper and lower case: 0$', out, re.M) is not None, json.dumps(built, sort_keys=True))
    # which parts the 62,264 are: every part number in the newest list of a Rebrickable set or figure, spare parts included - of every one of the
    # 29,015 sets, also the ones this site keeps no card for (the count for the kept sets and the figures alone is printed beside it)
    part_names = {r['part_num'] for r in rows('parts')}
    newest_owner = {v[1]: sn for sn, v in newest.items()}
    kept_rb = stored | unreached
    in_any, in_kept, in_fig, spare_only, not_spare = set(), set(), set(), set(), set()
    n_inv_parts = 0
    for r in rows('inventory_parts'):
        n_inv_parts += 1
        owner = newest_owner.get(r['inventory_id'])
        if owner is None or not (owner in set_nums or owner in known):
            continue
        in_any.add(r['part_num'])
        (not_spare if (r.get('is_spare') or '').strip().lower() in ('f', 'false', '0', '') else spare_only).add(r['part_num'])
        if owner in known:
            in_fig.add(r['part_num'])
        if owner in known or owner.lower() in kept_rb:
            in_kept.add(r['part_num'])
    spare_only -= not_spare
    ok('D downloads: the parts listed are exactly the part numbers in the newest list of a Rebrickable set or figure (spare parts count, as the README says), all of them known to parts.csv; and how many are in a set or figure this site lists',
       in_any == set(b_ids['part']) and len(in_kept) == listed_no and len(in_any - in_kept) == unlisted_no and in_any <= part_names and len(spare_only) > 0 and '（備用零件也算）' in cat_text,
       '%d in the newest lists, %d listed; %d of them only ever as a spare part; %d are in a set this site keeps or in a figure, %d only in sets it does not keep'
       % (len(in_any), len(b_ids['part']), len(spare_only), len(in_kept), len(in_any - in_kept)))
    # a full run into an empty folder (nothing in the repository is written): what the build makes of these downloads is what data/ holds
    work = tempfile.mkdtemp(prefix='check-docs-', dir=os.environ.get('WORK_DIR') or None)
    try:
        fresh_dir = os.path.join(work, 'out')
        os.makedirs(fresh_dir)
        run = subprocess.run([sys.executable, '-I', '-B', os.path.join(root, 'tools', 'build_catalog.py')], env=dict(os.environ, OFFLINE='1', DOWNLOAD_DIR=dl, OUT_DIR=fresh_dir, DRY_RUN='', FORCE=''),
                             capture_output=True, text=True)
        differ = []
        for sub in ('fig', 'set', 'browse'):
            a, b = os.path.join(data_dir, sub), os.path.join(fresh_dir, sub)
            names_a, names_b = sorted(os.listdir(a)), sorted(os.listdir(b)) if os.path.isdir(b) else []
            differ += ['%s/%s' % (sub, n) for n in sorted(set(names_a) ^ set(names_b))]
            for n in names_a:
                if n in names_b:
                    with open(os.path.join(a, n), 'rb') as fa, open(os.path.join(b, n), 'rb') as fb:
                        if fa.read() != fb.read():
                            differ.append('%s/%s' % (sub, n))
        try:
            with open(os.path.join(fresh_dir, 'meta.json'), encoding='utf-8') as f:
                fresh_meta = json.load(f)
        except (OSError, ValueError):
            fresh_meta = None
        ok('D downloads: run on the downloaded files into an empty folder, the build script as it is now writes byte for byte the files of data/fig, data/set and data/browse, and the same meta.json',
           run.returncode == 0 and not differ and fresh_meta == meta and len(os.listdir(os.path.join(fresh_dir, 'browse'))) == len(b_names),
           'exit %d; %d files differ: %s; meta %s' % (run.returncode, len(differ), ', '.join(differ[:6]), json.dumps(fresh_meta, sort_keys=True)))
        # a wrong year in one set, a missing column, a byte order mark, and themes and categories that hold only their first rows
        def damaged(name, table, change):
            d = os.path.join(work, name)
            os.makedirs(d)
            for n in os.listdir(dl):
                if n.endswith('.csv.gz') and n not in [x + '.csv.gz' for x in table]:
                    os.symlink(os.path.join(os.path.abspath(dl), n), os.path.join(d, n))
            for x in table:
                with gzip.open(os.path.join(dl, x + '.csv.gz'), 'rt', encoding='utf-8', newline='') as f:
                    text = f.read()
                with gzip.open(os.path.join(d, x + '.csv.gz'), 'wt', encoding='utf-8', newline='', compresslevel=1) as f:
                    f.write(change(text))
                os.utime(os.path.join(d, x + '.csv.gz'), (os.path.getmtime(os.path.join(dl, x + '.csv.gz')),) * 2)
            o = os.path.join(work, name + '-out')
            os.makedirs(o)
            r = subprocess.run([sys.executable, '-I', '-B', os.path.join(root, 'tools', 'build_catalog.py')], env=dict(os.environ, OFFLINE='1', DRY_RUN='', FORCE='', DOWNLOAD_DIR=d, OUT_DIR=o), capture_output=True, text=True)
            return r, o
        for wrong_year in ('19', '20226'):
            r3, o3 = damaged('year' + wrong_year, ['sets'], lambda text: re.sub(r'(?m)^(75810-1,.*?),2019,', r'\g<1>,%s,' % wrong_year, text, count=1))
            names = sorted(os.listdir(os.path.join(o3, 'browse'))) if os.path.isdir(os.path.join(o3, 'browse')) else []
            old = json.load(open(os.path.join(o3, 'browse', 'part-1970s.json'), encoding='utf-8')) if 'part-1970s.json' in names else {'id': []}
            none = json.load(open(os.path.join(o3, 'browse', 'set-0.json'), encoding='utf-8')) if 'set-0.json' in names else {'id': []}
            ok('D downloads: one set with the year %s in sets.csv loses only its own year - the page can read every file, 3001 keeps its first year, the set is among those without one' % wrong_year,
               r3.returncode == 0 and len(names) > 70 and all(re.match(r'^(index|(fig|set|part)-(\d{4}s?|0))\.json$', n) and not re.match(r'^(fig|set|part)-(?!19|20[0-9][0-9]|0\.)', n) for n in names) and '3001' in old['id'] and '75810-1' in none['id'],
               'exit %d, %d files' % (r3.returncode, len(names)))
        r3, o3 = damaged('norgb', ['colors'], lambda text: text.replace('rgb', 'hex', 1))
        ok('D downloads: without the column rgb nothing is written, and the message names it', r3.returncode == 1 and 'Missing columns: colors.rgb. Nothing written.' in r3.stdout and not os.listdir(o3), r3.stdout[-120:].replace('\n', ' '))
        r3, o3 = damaged('bom', ['sets', 'colors', 'parts'], lambda text: '\ufeff' + text)
        ok('D downloads: a byte order mark at the start of a file changes nothing', r3.returncode == 0 and not subprocess.run(['diff', '-rq', data_dir, o3], capture_output=True, text=True).stdout, 'exit %d' % r3.returncode)
        r3, o3 = damaged('thin', ['themes', 'part_categories'], lambda text: ''.join(text.splitlines(True)[:4]))
        ok('D downloads: themes and part categories cut to their first rows are refused, for that reason', r3.returncode == 1 and re.search(r'incomplete \([\d,]+ figures without a theme; [\d,]+ sets without a theme; [\d,]+ parts without a category\)', r3.stdout) is not None and not os.listdir(o3), r3.stdout[-200:].replace('\n', ' '))
        # the guard for the parts: with every second row of inventory_parts every figure but one still has a parts list, so only the number of parts tells
        half = os.path.join(work, 'half')
        os.makedirs(half)
        for n in os.listdir(dl):
            if n.endswith('.csv.gz') and n != 'inventory_parts.csv.gz':
                os.symlink(os.path.join(os.path.abspath(dl), n), os.path.join(half, n))
        with gzip.open(os.path.join(dl, 'inventory_parts.csv.gz'), 'rt', encoding='utf-8', newline='') as f:
            lines = f.readlines()
        with gzip.open(os.path.join(half, 'inventory_parts.csv.gz'), 'wt', encoding='utf-8', newline='', compresslevel=1) as f:
            f.writelines(lines[:1] + lines[1::2])
        refused = []
        for before in (os.path.join(work, 'none'), data_dir):      # no data before: MIN_PARTS decides; the present data: nine tenths of its 62,264
            os.makedirs(before, exist_ok=True)
            r2 = subprocess.run([sys.executable, '-I', '-B', os.path.join(root, 'tools', 'build_catalog.py')], env=dict(os.environ, OFFLINE='1', DRY_RUN='1', FORCE='', DOWNLOAD_DIR=half, OUT_DIR=before),
                                capture_output=True, text=True)
            m2 = re.search(r'^The result looks incomplete \((\d+) parts in the search lists, (\d+) before\)\. Nothing written; set FORCE=1 to write it anyway\.$', r2.stdout, re.M)
            refused.append((r2.returncode, int(m2.group(1)), int(m2.group(2))) if m2 else (r2.returncode, r2.stdout[-160:].replace('\n', ' ')))
        note = re.search(r'^MIN_PARTS = (\d+)\s+# fewer parts than this means a source file changed shape \(([\d,]+) in 2026-12; the figures alone hold ([\d,]+)\)$', build, re.M)
        note2 = re.search(r'Half of\s+# inventory_parts still gives all figures but one a \(shorter\) parts list and ([\d,]+) parts: only the number of parts\s+# gives it away, by this comparison and, when there is nothing to compare with, by MIN_PARTS', build)
        whole_n = lambda m, i: int(m.group(i).replace(',', ''))
        ok('D downloads: with every second row of inventory_parts the build refuses to write, and for the number of parts alone - against no data (MIN_PARTS) and against the present lists; the numbers in its comments are right',
           bool(note) and bool(note2) and len(refused) == 2 and all(len(x) == 3 and x[0] == 1 for x in refused) and refused[0][2] == 0 and refused[1][2] == b_n('part') == whole_n(note, 2)
           and refused[0][1] == refused[1][1] == whole_n(note2, 1) < whole_n(note, 1) and len(in_fig) == whole_n(note, 3) and not os.listdir(os.path.join(work, 'none')),
           'refused: %s; MIN_PARTS %s; parts of the figures alone: %d' % (refused, note.group(1) if note else '?', len(in_fig)))
    finally:
        shutil.rmtree(work, ignore_errors=True)



print('\n'.join(res))
bad = sum(1 for r in res if r.startswith('FAIL'))
print('%d passed, %d failed' % (len(res) - bad, bad))
sys.exit(1 if bad else 0)
