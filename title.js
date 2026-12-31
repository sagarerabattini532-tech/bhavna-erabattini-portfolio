/* Paint-stroke page titles, matching the "My Journey" heading.
   Change a page's colour in COLOURS below. */
(() => {
const COLOURS = {
  draped:'#D22B66', beyond:'#6432C4', astitva:'#A81C10', aurat:'#E8A400', thalassa:'#0E7C9B',
  backstage:'#1C2FD0', internship:'#0B7F5C', void:'#34343C', unstitched:'#E8630A',
  feathered:'#6FA315', kutch:'#A2542B', ardhanarishvara:'#E5391B'
};
const EXTRA = {
  '&':['~ .95,1.02 .6,.68 .3,.34 .33,.13 .52,.08 .66,.24 .5,.42 .2,.62 .17,.82 .42,.92 .7,.8 .9,.52'],
  ',':['.6,.1 .4,.9']
};
const h = document.querySelector('body > h1'); if (!h) return;
const base = COLOURS[location.pathname.split('/').pop().replace('.html','')] || '#1C2FD0';
const text = h.textContent.trim(), words = text.toUpperCase().split(/\s+/);
const mix = (hex, to, k) => '#' + [1,3,5].map(i => Math.round(parseInt(hex.slice(i,i+2),16)*(1-k) + to*k).toString(16).padStart(2,'0')).join('');
const shades = [base, mix(base,255,.24), mix(base,0,.24), base, mix(base,255,.1)];
const make = (w, H) => { const c = document.createElement('canvas'); c.width = w; c.height = H; return c; };
const strokes = ch => window.LETTERS[ch] || (EXTRA[ch] || []).map(s => ({ smooth: s[0]==='~', pts: s.replace('~ ','').split(' ').map(p => p.split(',').map(Number)) }));

function sample(pts, smooth) {
  const out = [], n = pts.length, at = i => pts[Math.max(0, Math.min(n-1, i))];
  for (let i = 0; i < n-1; i++) for (let s = 0; s < 16; s++) {
    const t = s/16, a = at(i-1), b = at(i), c = at(i+1), d = at(i+2);
    out.push([0,1].map(k => smooth
      ? .5*(2*b[k] + (c[k]-a[k])*t + (2*a[k]-5*b[k]+4*c[k]-d[k])*t*t + (3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)
      : b[k] + (c[k]-b[k])*t));
  }
  out.push(at(n-1)); return out;
}

/* draws the part of one brush stroke between points i0 and i1 */
function lay(x, path, w, seed, i0, i1) {
  const count = 22;
  x.lineCap = 'butt'; x.lineJoin = 'round';
  for (let b = 0; b < count; b++) {
    const off = (b/(count-1) - .5) * w, edge = b === 0 || b === count-1;
    x.strokeStyle = shades[(b*7 + seed*3 + (b>>2)) % shades.length];
    x.lineWidth = w/count*1.7;
    x.shadowColor = edge ? '#0006' : 'transparent'; x.shadowBlur = edge ? w*.12 : 0;
    x.beginPath();
    for (let i = i0; i <= i1; i++) {
      const p = path[i], a = path[Math.max(0,i-1)], c = path[Math.min(path.length-1,i+1)];
      const dx = c[0]-a[0], dy = c[1]-a[1], l = Math.hypot(dx,dy) || 1;
      x[i === i0 ? 'moveTo' : 'lineTo'](p[0] - dy/l*off, p[1] + dx/l*off);
    }
    x.stroke();
  }
}

let run = 0;
async function paint(animate) {
  const id = ++run;
  await document.fonts.load('80px D');
  if (id !== run) return;
  const W = h.clientWidth, m = make(1,1).getContext('2d');
  let f = Math.min(92, W/7);
  const set = c => { c.font = f + 'px D, Impact, sans-serif'; c.textBaseline = 'alphabetic'; c.letterSpacing = f*.045 + 'px'; };
  set(m);
  while (Math.max(...words.map(w => m.measureText(w).width)) > W - 24) { f -= 2; set(m); }
  const lines = [''];
  for (const w of words) {
    const t = (lines.at(-1) + ' ' + w).trim();
    if (lines.at(-1) && m.measureText(t).width > W - 24) lines.push(w); else lines[lines.length-1] = t;
  }
  const cap = m.measureText('H').actualBoundingBoxAscent, lh = cap*1.34, H = Math.ceil(lines.length*lh + cap*.35);
  const c = make(W,H), x = c.getContext('2d'), rules = make(W,H), r = rules.getContext('2d'), letters = [];
  lines.forEach((line, row) => {
    const top = cap*.18 + row*lh, bottom = top + cap;
    r.strokeStyle = '#3A3A4288'; r.lineWidth = 1.5;
    for (const y of [top, bottom]) { r.beginPath(); r.moveTo(2, y+1); r.lineTo(Math.min(W, m.measureText(line).width+56), y-1); r.stroke(); }
    [...line].forEach((ch, i) => {
      if (ch === ' ') return;
      const left = 12 + m.measureText(line.slice(0,i)).width, g = m.measureText(ch);
      const bx = left - g.actualBoundingBoxLeft, bw = g.actualBoundingBoxLeft + g.actualBoundingBoxRight;
      const by = ch === ',' ? bottom - cap*.2 : top, bh = ch === ',' ? cap*.45 : cap;
      const pad = Math.ceil(f*.2), ox = Math.floor(bx)-pad, oy = Math.floor(by)-pad;
      const w = Math.ceil(bw)+pad*2, hh = Math.ceil(bh)+pad*2;
      const mask = make(w,hh), k = mask.getContext('2d'); set(k); k.fillText(ch, left-ox, bottom-oy);
      const paths = strokes(ch).map(s => sample(s.pts.map(p => [bx-ox + p[0]*bw, by-oy + p[1]*bh]), s.smooth));
      letters.push({ ch, left, bottom, ox, oy, mask, paths, layer: make(w,hh), out: make(w,hh), s: 0, i: 0 });
    });
  });

  h.textContent = ''; h.setAttribute('aria-label', text); h.classList.add('painted');
  c.setAttribute('aria-hidden','true'); h.append(c); h.style.height = H + 'px';

  const compose = l => {
    const o = l.out.getContext('2d');
    o.clearRect(0,0,l.out.width,l.out.height);
    o.globalCompositeOperation = 'source-over'; o.drawImage(l.layer,0,0);
    o.globalCompositeOperation = 'destination-in'; o.drawImage(l.mask,0,0);
  };
  const advance = (l, steps) => {
    const a = l.layer.getContext('2d');
    while (steps > 0 && l.s < l.paths.length) {
      const p = l.paths[l.s], end = Math.min(p.length-1, l.i + steps);
      lay(a, p, f*.36, l.s, l.i, end);
      steps -= Math.max(1, end - l.i); l.i = end;
      if (end === p.length-1) { l.s++; l.i = 0; }
    }
    if (l.s === l.paths.length) { /* fill any bare corners */
      a.shadowColor = 'transparent'; a.globalCompositeOperation = 'destination-over';
      set(a); a.fillStyle = base; a.fillText(l.ch, l.left-l.ox, l.bottom-l.oy);
      a.globalCompositeOperation = 'source-over'; l.done = true;
    }
    compose(l);
  };
  const show = () => {
    x.clearRect(0,0,W,H); x.drawImage(rules,0,0);
    x.shadowColor = '#0005'; x.shadowBlur = 5; x.shadowOffsetX = 3; x.shadowOffsetY = 4;
    for (const l of letters) x.drawImage(l.out, l.ox, l.oy);
    x.shadowColor = 'transparent';
  };

  if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    letters.forEach(l => advance(l, 1e6)); show(); return;
  }
  let n = 0;
  const tick = () => {
    if (id !== run) return;
    while (n < letters.length && letters[n].done) n++;
    letters.slice(n, n+2).forEach(l => l.done || advance(l, 7));
    show();
    if (n < letters.length) requestAnimationFrame(tick);
  };
  tick();
}
paint(true);
let last = h.clientWidth, timer;
addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => { if (h.clientWidth !== last) { last = h.clientWidth; paint(false); } }, 200); });
})();
