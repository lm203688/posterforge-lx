/* PosterForge business module — local-first academic & event poster editor.
   Template-driven A1/A2/A3/custom sizes; structured header, sections, and chart
   placeholders; export a high-resolution PNG (free: up to ~2/month + watermark)
   or a PDF (Pro). All templates are self-built; no third-party poster template is
   reused. Local-first: everything stays on your device. */
export const MODULE = {
  id: 'posterforge',
  title: 'Poster Studio',
  order: 40,
  async init(ctx) {
    const api = makePosterForge(ctx);
    ctx.poster = api;
    return api;
  },
  render(el) {
    renderEditor(el);
  }
};

/* ------------------------------------------------------------------ */
/* Sizes (mm). A1/A2/A3 plus custom.                                   */
const SIZES = [
  { id: 'a1', label: 'A1 (594×841 mm)', w: 594, h: 841 },
  { id: 'a2', label: 'A2 (420×594 mm)', w: 420, h: 594 },
  { id: 'a3', label: 'A3 (297×420 mm)', w: 297, h: 420 },
  { id: 'custom', label: 'Custom', w: 420, h: 594 }
];
const FREE_EXPORT_LIMIT = 2;

/* ------------------------------------------------------------------ */
/* Templates. All self-built (no Canva / PosterMyWall / Adobe reuse).  */
const TEMPLATES = [
  {
    id: 'academic', label: 'Academic Conference',
    theme: { primary: '#1e3a8a', accent: '#0ea5e9', ink: '#0f172a', mute: '#475569', font: 'sans-serif' },
    header: { title: 'The role of local-first tooling in research workflows', subtitle: 'A practical comparison of on-device and cloud pipelines', author: 'Alex Morgan', affiliation: 'Dept. of Applied Science, Example University' },
    sections: [
      { id: 's1', kind: 'text', title: 'Background', body: 'Research teams increasingly run small, repeatable tools as part of their workflow. On-device tools remove sign-up friction and keep sensitive source data on the machine.' },
      { id: 's2', kind: 'text', title: 'Methods', body: 'We surveyed 120 researchers across three departments. Each participant ran a common analysis task with both an on-device tool and a cloud alternative, and reported time-to-complete, cost, and privacy comfort.' },
      { id: 's3', kind: 'chart', title: 'Results', body: 'Time-to-complete by tool', chart: { labels: ['On-device', 'Cloud'], values: [24, 41], color: '#0ea5e9' } },
      { id: 's4', kind: 'text', title: 'Conclusion', body: 'On-device tools were competitive on speed and scored higher on privacy comfort, while avoiding recurring subscription cost.' }
    ],
    footer: 'Example Conference 2026 · Poster session B', cols: 2
  },
  {
    id: 'research', label: 'Research Poster',
    theme: { primary: '#134e4a', accent: '#2dd4bf', ink: '#0f172a', mute: '#475569', font: 'sans-serif' },
    header: { title: 'Evaluating low-bandwidth image pipelines in the browser', subtitle: 'Poster 14 · Data & Systems track', author: 'Jordan Lee', affiliation: 'Human-Computer Interaction Lab, Example University' },
    sections: [
      { id: 's1', kind: 'text', title: 'Objective', body: 'Determine whether browser-side image processing is a practical alternative to server round-trips on low-bandwidth connections.' },
      { id: 's2', kind: 'text', title: 'Method', body: 'We benchmarked a 2 MB image set through three pipelines: full upload, resized upload, and fully on-device processing.' },
      { id: 's3', kind: 'chart', title: 'Throughput', body: 'Median time (s) by connection', chart: { labels: ['4G', 'Wi-Fi', 'Fiber'], values: [8.2, 3.1, 1.6], color: '#2dd4bf' } },
      { id: 's4', kind: 'text', title: 'Conclusion', body: 'On-device processing eliminated upload wait on 4G and used 0 bytes of upstream data, at a modest local compute cost.' }
    ],
    footer: 'Research Day 2026 · Human-Computer Interaction', cols: 3
  },
  {
    id: 'event', label: 'Event Poster',
    theme: { primary: '#7c2d12', accent: '#ea580c', ink: '#1c1917', mute: '#78716c', font: 'sans-serif' },
    header: { title: 'Spring Maker Fair 2026', subtitle: 'A weekend of building, hacking, and showing off', author: 'Community Hall', affiliation: 'Saturday–Sunday · 10:00–18:00' },
    sections: [
      { id: 's1', kind: 'text', title: 'What to expect', body: 'Hands-on build stations, a lightning talk stage, a beginner soldering corner, and a community gallery of finished projects.' },
      { id: 's2', kind: 'text', title: 'Schedule', body: 'Sat: build-a-thon and talks. Sun: open gallery and awards. Free entry; bring a laptop if you have one.' },
      { id: 's3', kind: 'text', title: 'Venue', body: 'Community Hall, 2 Main Street. Nearest rail is Central, a five-minute walk. Accessible entrance on the north side.' }
    ],
    footer: 'sponsored by local makers', cols: 1
  },
  {
    id: 'promo', label: 'Promo Poster',
    theme: { primary: '#1e40af', accent: '#f59e0b', ink: '#0f172a', mute: '#64748b', font: 'sans-serif' },
    header: { title: 'Launch week — 30% off', subtitle: 'All plans, first 100 customers', author: 'Acme Studio', affiliation: 'acme.example.com · offer ends Sunday' },
    sections: [
      { id: 's1', kind: 'text', title: 'What is included', body: 'Every Pro feature at no extra cost for the first year, plus onboarding support and a private community channel.' },
      { id: 's2', kind: 'chart', title: 'Early demand', body: 'Sign-ups per day this week', chart: { labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], values: [18, 26, 31, 44, 52], color: '#f59e0b' } },
      { id: 's3', kind: 'text', title: 'Call to action', body: 'Use code LAUNCH30 at checkout before Sunday to lock in the discount.' }
    ],
    footer: 'No subscription · cancel any time', cols: 2
  },
  {
    id: 'minimal', label: 'Minimal Clean',
    theme: { primary: '#0f172a', accent: '#6366f1', ink: '#0f172a', mute: '#64748b', font: 'sans-serif' },
    header: { title: 'Reading habits across three cohorts', subtitle: 'A short visual summary', author: 'Sam Rivera', affiliation: 'Library Science, Example University' },
    sections: [
      { id: 's1', kind: 'text', title: 'Abstract', body: 'We tracked weekly reading time for three cohorts over eight weeks and compared print, ebook, and audio formats.' },
      { id: 's2', kind: 'chart', title: 'Findings', body: 'Average minutes per week', chart: { labels: ['Print', 'Ebook', 'Audio'], values: [72, 58, 44], color: '#6366f1' } },
      { id: 's3', kind: 'text', title: 'Next steps', body: 'Extend the study to a wider age range and add a retention check at twelve weeks.' }
    ],
    footer: 'Example University Library · 2026', cols: 2
  },
  {
    id: 'symposium', label: 'Symposium',
    theme: { primary: '#14532d', accent: '#22c55e', ink: '#052e16', mute: '#4b5563', font: 'sans-serif' },
    header: { title: 'Community energy projects: a review', subtitle: 'Symposium on Sustainable Systems', author: 'Priya Nair', affiliation: 'Centre for Energy, Example University' },
    sections: [
      { id: 's1', kind: 'text', title: 'Overview', body: 'A review of 24 community-led energy projects, covering governance models, financing, and reported outcomes.' },
      { id: 's2', kind: 'text', title: 'Methods', body: 'Projects were scored on participation, cost per household, and energy saved. Interviews were conducted with project leads.' },
      { id: 's3', kind: 'chart', title: 'Participation', body: 'Households involved per project', chart: { labels: ['Solar', 'Wind', 'Heat'], values: [140, 96, 210], color: '#22c55e' } },
      { id: 's4', kind: 'text', title: 'Discussion', body: 'Shared financing and volunteer capacity were the strongest predictors of sustained operation beyond the first year.' }
    ],
    footer: 'Sustainable Systems Symposium 2026', cols: 2
  }
];

/* ------------------------------------------------------------------ */
const EXPORT_PREFIX = 'posterforge_export_';
function esc(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function monthKey() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}
function exportCount() {
  try { return parseInt(window.localStorage.getItem(EXPORT_PREFIX + monthKey()) || '0', 10) || 0; }
  catch (e) { return 0; }
}
function recordExport() {
  try { window.localStorage.setItem(EXPORT_PREFIX + monthKey(), String(exportCount() + 1)); } catch (e) {}
}
function templateById(id) {
  return TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];
}
function makePosterFromTemplate(t) {
  return {
    size: 'a1', customW: 594, customH: 841, bg: '#ffffff',
    theme: Object.assign({}, t.theme),
    header: Object.assign({}, t.header),
    sections: t.sections.map((s) => Object.assign({ id: s.id + '_' + Math.random().toString(36).slice(2, 6) }, s, s.chart ? { chart: Object.assign({}, s.chart) } : {})),
    footer: t.footer, cols: t.cols
  };
}
function dimsOf(poster) {
  if (poster.size === 'custom') return { w: Number(poster.customW) || 420, h: Number(poster.customH) || 594 };
  const s = SIZES.find((x) => x.id === poster.size) || SIZES[0];
  return { w: s.w, h: s.h };
}

/* ------------------------------------------------------------------ */
/* API.                                                               */
function makePosterForge(ctx) {
  const cfg = (ctx.config && ctx.config.posterforge) || {};
  const api = {
    freeExportLimit: cfg.freeExportLimit || FREE_EXPORT_LIMIT,
    isPro: () => Boolean(ctx.pro && ctx.pro.isPro && ctx.pro.isPro()),
    templates: TEMPLATES,
    sizes: SIZES,
    monthKey, exportCount, recordExport,
    makePosterFromTemplate,
    renderPoster,
    async savePoster(rec) {
      const now = Date.now();
      const clean = Object.assign({}, rec, { updatedAt: now });
      if (rec.id) return ctx.db.update('posters', rec.id, clean);
      clean.createdAt = now;
      return ctx.db.add('posters', clean);
    },
    async listPosters() { return ctx.db.getAll('posters'); }
  };
  ctx.poster = api;
  return api;
}

/* ------------------------------------------------------------------ */
/* Canvas rendering. Render at pxPerMm (px per millimetre).            */
function wrapText(ctx, text, maxW) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; }
    else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}
function drawChart(ctx, x, y, w, h, chart) {
  const vals = (chart && chart.values) || [];
  const labels = (chart && chart.labels) || [];
  const color = (chart && chart.color) || '#0ea5e9';
  const pad = 6;
  const max = Math.max(1, ...vals);
  const bw = (w - pad * 2) / Math.max(1, vals.length);
  ctx.save();
  ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 1;
  for (let i = 1; i <= 3; i++) { const gy = y + h - (h * i) / 4; ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke(); }
  vals.forEach((v, i) => {
    const bx = x + pad + i * bw;
    const bh = (v / max) * (h - pad * 2);
    ctx.fillStyle = color;
    ctx.fillRect(bx + 2, y + h - pad - bh, bw - 4, bh);
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.font = '11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    if (labels[i]) ctx.fillText(String(labels[i]), bx + bw / 2, y + h - 1);
  });
  ctx.restore();
}

function renderPoster(canvas, poster, pxPerMm, opts) {
  const d = dimsOf(poster);
  const W = Math.max(1, Math.round(d.w * pxPerMm));
  const H = Math.max(1, Math.round(d.h * pxPerMm));
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const t = poster.theme;
  const px = (mm) => mm * pxPerMm;
  const M = px(14);
  const bodyW = W - 2 * M;
  ctx.fillStyle = poster.bg || '#ffffff';
  ctx.fillRect(0, 0, W, H);

  /* Header band. */
  const headerH = px(92);
  ctx.fillStyle = t.primary;
  ctx.fillRect(0, 0, W, headerH);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.font = '700 ' + px(24) + 'px ' + t.font;
  const tl = wrapText(ctx, poster.header.title, bodyW)[0] || '';
  ctx.fillText(tl, M, px(40));
  ctx.font = '400 ' + px(13) + 'px ' + t.font;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.fillText(poster.header.subtitle, M, px(64));
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 ' + px(11) + 'px ' + t.font;
  ctx.fillText(poster.header.author + ' · ' + poster.header.affiliation, M, px(84));

  /* Author line under band. */
  ctx.fillStyle = t.ink;
  ctx.font = '600 ' + px(11) + 'px ' + t.font;
  ctx.fillText(poster.header.author, M, headerH + px(22));
  ctx.fillStyle = t.mute;
  ctx.font = '400 ' + px(10) + 'px ' + t.font;
  ctx.fillText(poster.header.affiliation, M, headerH + px(38));

  /* Sections grid. */
  const cols = Math.max(1, Number(poster.cols) || 2);
  const gap = px(10);
  const top = headerH + px(54);
  const cellW = (bodyW - gap * (cols - 1)) / cols;
  const footH = px(34);
  const availH = H - top - footH - M;
  const secH = (availH - gap * (Math.ceil(poster.sections.length / cols) - 1)) / Math.max(1, Math.ceil(poster.sections.length / cols));
  poster.sections.forEach((s, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const x = M + col * (cellW + gap);
    const y = top + row * (secH + gap);
    /* Card. */
    ctx.fillStyle = 'rgba(0,0,0,0.04)';
    ctx.fillRect(x, y, cellW, secH);
    ctx.strokeStyle = 'rgba(0,0,0,0.08)'; ctx.lineWidth = 1;
    ctx.strokeRect(x, y, cellW, secH);
    const inX = x + px(10), inW = cellW - px(20);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = t.accent;
    ctx.font = '700 ' + px(13) + 'px ' + t.font;
    ctx.fillText(s.title, inX, y + px(20));
    ctx.fillStyle = t.ink;
    ctx.font = '400 ' + px(10) + 'px ' + t.font;
    let ty = y + px(38);
    const bodyLines = wrapText(ctx, s.body, inW);
    for (const ln of bodyLines) { if (ty > y + secH - px(10)) break; ctx.fillText(ln, inX, ty); ty += px(14); }
    if (s.kind === 'chart') {
      const ch = { x: inX, y: ty + px(4), w: inW, h: Math.max(px(30), y + secH - ty - px(16)) };
      drawChart(ctx, ch.x, ch.y, ch.w, ch.h, s.chart);
    }
  });

  /* Footer. */
  ctx.fillStyle = t.primary;
  ctx.fillRect(0, H - footH, W, footH);
  ctx.fillStyle = '#ffffff';
  ctx.font = '400 ' + px(10) + 'px ' + t.font;
  ctx.textAlign = 'center';
  ctx.fillText(poster.footer, W / 2, H - footH + px(21));
  ctx.textAlign = 'left';

  /* Watermark (free tier). */
  if (opts && opts.watermark) {
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#111827';
    ctx.font = '700 ' + px(14) + 'px ' + t.font;
    ctx.textAlign = 'right';
    ctx.fillText('PosterForge', W - px(8), H - footH - px(8));
    ctx.restore();
  }
}

/* ------------------------------------------------------------------ */
/* Minimal single-image PDF (image embedded, page sized in points).    */
function makePdfFromJpeg(jpegDataUrl, wPt, hPt, jpgW, jpgH) {
  const b64 = String(jpegDataUrl).split(',')[1] || '';
  const bin = atob(b64);
  const img = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) img[i] = bin.charCodeAt(i);
  const content = 'q\n' + wPt + ' 0 0 ' + hPt + ' 0 0 cm\n/Im0 Do\nQ\n';
  const contentBytes = new TextEncoder().encode(content);
  const objs = [];
  objs.push('<< /Type /Catalog /Pages 2 0 R >>');
  objs.push('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + wPt + ' ' + hPt + '] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>');
  objs.push('<< /Length ' + contentBytes.length + ' >>\nstream\n' + content + 'endstream');
  objs.push('<< /Type /XObject /Subtype /Image /Width ' + jpgW + ' /Height ' + jpgH + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + img.length + ' >>\nstream\n');
  let out = '%PDF-1.4\n';
  const offsets = [0];
  for (let i = 0; i < objs.length; i++) {
    offsets.push(out.length);
    out += (i + 1) + ' 0 obj\n' + objs[i] + (i === 4 ? '\n' : '\nendobj\n');
  }
  const xrefPos = out.length;
  out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
  for (let i = 1; i <= objs.length; i++) out += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  out += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF\n';
  const head = new TextEncoder().encode(out);
  const tail = new Uint8Array(head.length + img.length);
  tail.set(head, 0);
  tail.set(img, head.length);
  return new Blob([tail], { type: 'application/pdf' });
}

/* ------------------------------------------------------------------ */
/* Exports.                                                            */
async function exportPng(api, poster, scale) {
  const cnv = document.createElement('canvas');
  renderPoster(cnv, poster, scale, { watermark: !api.isPro() });
  const blob = await new Promise((r) => cnv.toBlob(r, 'image/png'));
  if (!blob) throw new Error('PNG export failed.');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = (poster.header.title || 'poster').replace(/[^a-z0-9]+/gi, '-').slice(0, 40) + '.png';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  return blob.size;
}
async function exportPdf(api, poster, scale) {
  const cnv = document.createElement('canvas');
  renderPoster(cnv, poster, scale, { watermark: false });
  const dataUrl = cnv.toDataURL('image/jpeg', 0.92);
  const d = dimsOf(poster);
  const wPt = Math.round((d.w / 25.4) * 72);
  const hPt = Math.round((d.h / 25.4) * 72);
  const blob = makePdfFromJpeg(dataUrl, wPt, hPt, cnv.width, cnv.height);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = (poster.header.title || 'poster').replace(/[^a-z0-9]+/gi, '-').slice(0, 40) + '.pdf';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  return blob.size;
}

/* ------------------------------------------------------------------ */
/* UI.                                                                */
let state = { poster: null, sel: null };
function renderEditor(el) {
  const api = el.__api;
  el.innerHTML =
    '<section class="panel">' +
      '<div class="row between"><div><h2>Poster Studio</h2>' +
      '<p class="muted small">Pick a self-built template, edit the header and sections, then export a high-resolution PNG or a PDF. Everything stays on your device.</p></div>' +
      '<button class="ghost" data-x="new">New</button></div>' +
      '<div class="chips" data-x="templates"></div>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">' +
        '<label class="inline"><span style="margin:0 6px 0 0">Size</span><select data-x="size"></select></label>' +
        '<label class="inline"><span style="margin:0 6px 0 0">Columns</span><select data-x="cols"><option value="1">1</option><option value="2" selected>2</option><option value="3">3</option></select></label>' +
        '<button class="primary" data-x="png">Export PNG</button>' +
        '<button class="ghost" data-x="pdf">Export PDF (Pro)</button>' +
        '<button class="ghost" data-x="save">Save project</button>' +
        '<button class="ghost" data-x="load">Load projects</button>' +
      '</div>' +
      '<p class="muted small" data-x="status"></p>' +
    '</section>' +
    '<div class="grid2">' +
      '<section class="panel"><div style="overflow:auto;max-height:75vh"><canvas data-x="canvas" style="width:100%;height:auto;border:1px solid var(--line,#e5e7eb);border-radius:8px;background:#fff"></canvas></div></section>' +
      '<section class="panel">' +
        '<h3>Header</h3>' +
        '<label><span>Title</span><input data-x="title" /></label>' +
        '<label><span>Subtitle</span><input data-x="subtitle" /></label>' +
        '<label><span>Author</span><input data-x="author" /></label>' +
        '<label><span>Affiliation</span><input data-x="affiliation" /></label>' +
        '<label><span>Footer</span><input data-x="footer" /></label>' +
        '<h3 style="margin-top:14px">Sections</h3>' +
        '<div data-x="sections"></div>' +
        '<div class="row" style="gap:8px;margin-top:8px"><button class="ghost" data-x="addText">Add text section</button><button class="ghost" data-x="addChart">Add chart section</button></div>' +
        '<h3 style="margin-top:14px">Colours</h3>' +
        '<div class="grid2">' +
          '<label><span>Primary</span><input type="color" data-x="primary" /></label>' +
          '<label><span>Accent</span><input type="color" data-x="accent" /></label>' +
        '</div>' +
      '</section>' +
    '</div>';

  const q = (x) => el.querySelector('[data-x="' + x + '"]');
  const canvas = q('canvas');
  const status = q('status');
  const scale = 2.0; /* display px per mm (fitted by CSS width) */

  function setStatus(t) { status.textContent = t || ''; }
  function poster() { return state.poster; }
  function draw() {
    if (!poster()) return;
    renderPoster(canvas, poster(), scale, { watermark: !api.isPro() && api.exportCount() >= api.freeExportLimit });
  }
  function refresh() { draw(); renderSections(); }

  /* Template chips. */
  const tplBox = q('templates');
  tplBox.innerHTML = api.templates.map((t) => '<button class="chip" data-tpl="' + t.id + '">' + esc(t.label) + '</button>').join('');
  tplBox.querySelectorAll('[data-tpl]').forEach((b) => {
    b.addEventListener('click', () => {
      state.poster = api.makePosterFromTemplate(templateById(b.dataset.tpl));
      state.sel = null;
      syncForm();
      refresh();
      setStatus('Loaded "' + templateById(b.dataset.tpl).label + '" template.');
    });
  });

  /* Size select. */
  q('size').innerHTML = api.sizes.map((s) => '<option value="' + s.id + '">' + esc(s.label) + '</option>').join('');
  q('size').addEventListener('change', () => {
    if (poster()) { poster().size = q('size').value; draw(); }
  });
  q('cols').addEventListener('change', () => {
    if (poster()) { poster().cols = Number(q('cols').value) || 2; draw(); }
  });

  /* Header form. */
  [['title', 'title'], ['subtitle', 'subtitle'], ['author', 'author'], ['affiliation', 'affiliation'], ['footer', 'footer']].forEach(([x, k]) => {
    q(x).addEventListener('input', () => { if (poster()) { poster().header[k] = q(x).value; draw(); } });
  });
  q('primary').addEventListener('input', () => { if (poster()) { poster().theme.primary = q('primary').value; draw(); } });
  q('accent').addEventListener('input', () => { if (poster()) { poster().theme.accent = q('accent').value; draw(); } });

  function syncForm() {
    if (!poster()) return;
    q('title').value = poster().header.title || '';
    q('subtitle').value = poster().header.subtitle || '';
    q('author').value = poster().header.author || '';
    q('affiliation').value = poster().header.affiliation || '';
    q('footer').value = poster().footer || '';
    q('size').value = poster().size;
    q('cols').value = String(poster().cols || 2);
    q('primary').value = poster().theme.primary || '#1e3a8a';
    q('accent').value = poster().theme.accent || '#0ea5e9';
  }

  /* Sections list. */
  function renderSections() {
    const box = q('sections');
    if (!poster()) { box.innerHTML = ''; return; }
    box.innerHTML = poster().sections.map((s, i) =>
      '<div class="item" data-idx="' + i + '" style="border-left:3px solid ' + (state.sel === i ? esc(poster().theme.accent) : 'transparent') + ';padding:6px 8px">' +
        '<div class="row between"><strong class="small">' + (i + 1) + '. ' + esc(s.kind === 'chart' ? 'Chart · ' : '') + esc(s.title || 'Section') + '</strong>' +
        '<span class="row" style="gap:4px"><button class="btn-inline" data-sec="up" data-idx="' + i + '">↑</button>' +
        '<button class="btn-inline" data-sec="down" data-idx="' + i + '">↓</button>' +
        '<button class="btn-inline danger" data-sec="del" data-idx="' + i + '">Delete</button></span></div>' +
        '<input data-sec="title" data-idx="' + i + '" value="' + esc(s.title) + '" style="width:100%;margin-top:4px" />' +
        (s.kind === 'text'
          ? '<textarea data-sec="body" data-idx="' + i + '" rows="2" style="width:100%;margin-top:4px">' + esc(s.body) + '</textarea>'
          : '<input data-sec="labels" data-idx="' + i + '" value="' + esc((s.chart && s.chart.labels || []).join(', ')) + '" placeholder="Chart labels (comma separated)" style="width:100%;margin-top:4px" />') +
      '</div>').join('');
    box.querySelectorAll('[data-sec]').forEach((inp) => {
      const i = Number(inp.dataset.idx);
      const act = inp.dataset.sec;
      if (act === 'up' || act === 'down' || act === 'del') {
        inp.addEventListener('click', () => {
          const arr = poster().sections;
          const k = Number(inp.dataset.idx);
          if (act === 'del') { arr.splice(k, 1); state.sel = null; }
          else { const j = act === 'up' ? k - 1 : k + 1; if (j < 0 || j >= arr.length) return; const tmp = arr[k]; arr[k] = arr[j]; arr[j] = tmp; state.sel = j; }
          refresh();
        });
        return;
      }
      inp.addEventListener('input', () => {
        const s = poster().sections[i];
        if (!s) return;
        if (act === 'title') s.title = inp.value;
        else if (act === 'body') s.body = inp.value;
        else if (act === 'labels') { if (!s.chart) s.chart = { labels: [], values: [], color: poster().theme.accent }; s.chart.labels = inp.value.split(',').map((x) => x.trim()).filter(Boolean); }
        draw();
      });
      inp.addEventListener('focus', () => { state.sel = i; renderSections(); });
    });
  }

  q('addText').addEventListener('click', () => {
    if (!poster()) return;
    poster().sections.push({ id: 's_' + Date.now(), kind: 'text', title: 'New section', body: 'Add your text here.' });
    state.sel = poster().sections.length - 1;
    refresh();
  });
  q('addChart').addEventListener('click', () => {
    if (!poster()) return;
    poster().sections.push({ id: 's_' + Date.now(), kind: 'chart', title: 'New chart', body: 'Chart title', chart: { labels: ['A', 'B', 'C'], values: [3, 5, 4], color: poster().theme.accent } });
    state.sel = poster().sections.length - 1;
    refresh();
  });

  /* Export. */
  q('png').addEventListener('click', async () => {
    if (!poster()) { setStatus('Load a template first.'); return; }
    const free = !api.isPro();
    if (free && api.exportCount() >= api.freeExportLimit) {
      setStatus('Free tier: up to ' + api.freeExportLimit + ' exports per month. Upgrade to Pro for unlimited exports and no watermark.');
      return;
    }
    try {
      setStatus('Rendering PNG…');
      const size = await exportPng(api, poster(), 6);
      api.recordExport();
      setStatus('Exported PNG (' + Math.round(size / 1024) + ' KB).' + (free ? ' ' + (api.freeExportLimit - api.exportCount()) + ' free export' + (api.freeExportLimit - api.exportCount() === 1 ? '' : 's') + ' left this month.' : ''));
      draw();
    } catch (e) { setStatus('Export failed: ' + (e.message || e)); }
  });
  q('pdf').addEventListener('click', async () => {
    if (!poster()) { setStatus('Load a template first.'); return; }
    if (!api.isPro()) { setStatus('PDF export is a Pro feature. Upgrade in the Pro tab.'); return; }
    try {
      setStatus('Rendering PDF…');
      const size = await exportPdf(api, poster(), 6);
      setStatus('Exported PDF (' + Math.round(size / 1024) + ' KB).');
    } catch (e) { setStatus('Export failed: ' + (e.message || e)); }
  });

  /* Save / load. */
  q('save').addEventListener('click', async () => {
    if (!poster()) { setStatus('Load a template first.'); return; }
    const name = (poster().header.title || 'poster').slice(0, 40);
    await api.savePoster({ id: null, name, poster: JSON.parse(JSON.stringify(poster())), ts: Date.now() });
    setStatus('Saved "' + name + '" to local storage.');
  });
  q('load').addEventListener('click', async () => {
    const list = await api.listPosters();
    if (!list.length) { setStatus('No saved posters yet.'); return; }
    const last = list[list.length - 1];
    state.poster = JSON.parse(JSON.stringify(last.poster));
    state.sel = null;
    syncForm(); refresh();
    setStatus('Loaded "' + (last.name || 'poster') + '".');
  });

  q('new').addEventListener('click', () => {
    state.poster = api.makePosterFromTemplate(TEMPLATES[0]);
    state.sel = null;
    syncForm(); refresh();
    setStatus('New poster from "' + TEMPLATES[0].label + '".');
  });

  /* Initial render. */
  state.poster = api.makePosterFromTemplate(TEMPLATES[0]);
  state.sel = null;
  syncForm(); refresh();
  setStatus('Free tier: up to ' + api.freeExportLimit + ' exports per month (with a small watermark). Pro: unlimited exports, no watermark, PDF export, and all academic packs.');
}
