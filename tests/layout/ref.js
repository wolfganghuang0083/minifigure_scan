// Independent reference: reads the list files and computes what the page should show.
const fs = require('fs');
const D = require('path').resolve(process.env.REPO || require('path').join(__dirname, '..', '..'), 'data/browse') + '/';
const ix = JSON.parse(fs.readFileSync(D + 'index.json', 'utf8'));
const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function load(kind) {
  const rows = [];
  ix[kind].files.forEach(([name], fi) => {
    const d = JSON.parse(fs.readFileSync(D + kind + '-' + name + '.json', 'utf8'));
    for (let i = 0; i < d.id.length; i++) {
      const r = { id: d.id[i], key: kind === 'part' ? d.id[i] : d.id[i].toLowerCase(), name: d.name[i], seq: fi * 1e5 + i };
      if (kind === 'part') { r.year = d.y0[i]; r.y1 = d.y1[i]; r.cat = d.cats[d.cat[i]] || ''; r.ns = d.ns[i]; r.col = d.col[i].map(k => d.cols[k][0]); r.nc = r.col.length; r.alt = ''; }
      else { r.year = d.year[i]; r.theme = d.themes[d.theme[i]] || ''; r.top = r.theme.split(' / ')[0]; r.np = d.np[i]; if (kind === 'set') { r.nf = d.nf[i]; r.alt = d.alt[i] || ''; } else { r.ns = d.ns[i]; r.alt = ''; } }
      if (name === '0') r.year = 0;
      r.txt = fold(r.id + ' ' + r.alt + ' ' + r.name);
      rows.push(r);
    }
  });
  return rows;
}
const nat = s => s.toLowerCase().replace(/\d+/g, n => n.padStart(8, '0'));
const DESC = { year: true, np: true, ns: true, nf: true, nc: true };
function sorted(rows, sort, flip) {
  const up = (DESC[sort] ? -1 : 1) * (flip ? -1 : 1);
  const text = f => (a, b) => { const x = f(a), y = f(b); return x === y ? 0 : !x ? 1 : !y ? -1 : x < y ? -up : up; };
  let cmp;
  if (sort === 'year') cmp = (a, b) => a.year === b.year ? 0 : !a.year ? 1 : !b.year ? -1 : up * (a.year - b.year);
  else if (sort === 'name') cmp = text(r => fold(r.name));
  else if (sort === 'id') cmp = text(r => nat(r.id));
  else if (sort === 'theme') { const t = text(r => fold(r.top)); cmp = (a, b) => t(a, b) || (a.theme < b.theme ? -1 : a.theme > b.theme ? 1 : 0); }
  else if (sort === 'cat') cmp = text(r => fold(r.cat));
  else cmp = (a, b) => up * (a[sort] - b[sort]);
  return rows.slice().sort((a, b) => cmp(a, b) || a.seq - b.seq);
}
// '2 x 4' is one size and a whole theme's name in the text stands for being in that theme
const match = (rows, q) => {
  const w = fold(q.normalize('NFKC').trim().replace(/\s+/g, ' ')).replace(/(\d) x (?=\d)/g, '$1_x_').split(' ').map(x => x.replace(/_/g, ' '));
  const one = (r, x) => / x /.test(x) ? new RegExp('(^|[^\\d./])' + x + '(?![\\d./])').test(r.txt) : r.txt.indexOf(x) >= 0;
  return rows.filter(r => { const got = new Set(); (r.theme || '').split(' / ').map(t => fold(t).split(' ')).forEach(t => { for (let i = 0; t[0] && i + t.length <= w.length; i++) if (t.every((y, k) => y === w[i + k])) t.forEach((y, k) => got.add(i + k)); });
    if (w.every((x, i) => got.has(i) || one(r, x))) return true;
    // one word of the theme's name is enough as well (last review): whole, or from four letters on its beginning; small words need another one
    const T = fold(r.theme || '').split(/[^a-z0-9]+/).concat(fold(r.theme || '').split(' ')), hit = w.map(x => T.some(t => t === x || (x.length > 3 && t.indexOf(x) === 0)));
    return hit.some((h, i) => h && !/^(the|and|of|with|in|lego|series|friends|\d+|.)$/.test(w[i])) && w.every((x, i) => hit[i] || one(r, x)); });
};
module.exports = { ix, load, sorted, match, fold, nat };
