{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const FONTS = [
  ['Plain', '700 %s Archivo, Arial, sans-serif'], ['Narrow', '600 %s Oswald, "Arial Narrow", sans-serif'],
  ['Classic', '700 %s "Libre Caslon Text", Georgia, serif'], ['Typewriter', '700 %s "Courier Prime", "Courier New", monospace'],
  ['Handwritten', '700 %s Kalam, cursive']];
const BORDERS = ['None', 'Single', 'Double'];
const EXAMPLES = {
  'Company address': { type: 0, size: 2, font: 0, border: 1, ink: 0, lines: ['Harbour Lane Bakery', '14 Harbour Lane, Whitby', 'Phone 555 0148'] },
  'Round seal': { type: 0, size: 5, font: 1, border: 2, ink: 1, lines: ['ORCHARD LANE DENTAL', 'WHITBY', 'Reg. 20418'] },
  'Approved': { type: 0, size: 1, font: 1, border: 2, ink: 2, lines: ['APPROVED'] },
  'Signature': { type: 1, size: 2, font: 2, border: 0, ink: 1, lines: ['Eleanor Price', 'Office manager'], demoSign: true },
};
const EMPTY = { type: 0, size: 2, font: 0, border: 1, ink: 0, lines: [''], logo: null, sign: null };
const clone = o => JSON.parse(JSON.stringify(o));
let state = { ...clone(EMPTY), ...clone(EXAMPLES['Company address']) }, before = null;
try { const s = JSON.parse(localStorage.stampDesign); if (Array.isArray(s.lines) && SHOP.types[s.type]?.sizes[s.size] && SHOP.inks[s.ink] && FONTS[s.font]) state = { ...clone(EMPTY), ...s }; } catch {}

const type = () => SHOP.types[state.type], size = () => type().sizes[state.size], ink = () => SHOP.inks[state.ink];
const sizeName = s => s.round ? `Round, ${s.round} mm` : `${s.w} × ${s.h} mm`;

// ---- Measuring and drawing. All lengths are millimetres.
const ruler = document.createElement('canvas').getContext('2d');
const css = px => FONTS[state.font][1].replace('%s', px);
const width = text => { ruler.font = css('100px'); return ruler.measureText(text).width / 100; }; // for a 1 mm letter size
const n = x => +x.toFixed(3);
let smallest = 99;
const letters = (x, y, fs, s, more = '') => { smallest = Math.min(smallest, fs * .7); return `<text x="${n(x)}" y="${n(y)}" text-anchor="middle" style="font:${esc(css(n(fs) + 'px'))}" ${more}>${esc(s)}</text>`; };
const picture = (p, x, y, w, h) => `<image href="${esc(p.src)}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" filter="url(#tint)"/>`;

// Lines of text, a logo and a signature inside a box
function block(x, y, w, h, lines, big) {
  let out = '';
  const { logo, sign } = state;
  if (logo && !big) {                               // logo on the left
    const lw = Math.min(w * (lines.length || sign ? .34 : 1), h * logo.r), lh = lw / logo.r;
    out += picture(logo, lines.length || sign ? x : x + (w - lw) / 2, y + (h - lh) / 2, lw, lh);
    x += lw + 2; w -= lw + 2;
  } else if (logo) {                                // logo above, for round stamps
    const lh = Math.min(h * (lines.length || sign ? .5 : 1), w / logo.r);
    out += picture(logo, x + (w - lh * logo.r) / 2, y, lh * logo.r, lh);
    y += lh + .6; h -= lh + .6;
  }
  if (sign) {
    const sh = Math.min(h * (lines.length ? .46 : 1), w / sign.r);
    out += picture(sign, x + (w - sh * sign.r) / 2, y, sh * sign.r, sh);
    y += sh + .4; h -= sh + .4;
  }
  if (!lines.length || w < 2 || h < .5) return out;
  const weight = lines.map((_, i) => i || big || sign ? 1 : 1.4), gap = 1.2;
  const unit = h / (weight.reduce((a, b) => a + b) * gap);
  const fit = lines.map((l, i) => Math.min(unit * weight[i], w / width(l)));
  const rest = Math.min(...fit.slice(big ? 0 : 1), unit);  // the smaller lines share one size
  const fs = fit.map((f, i) => i || big ? rest : Math.min(f, h * .8));
  let top = y + (h - fs.reduce((a, b) => a + b) * gap) / 2;
  lines.forEach((l, i) => { out += letters(x + w / 2, top + fs[i] * .95, fs[i], l); top += fs[i] * gap; });
  return out;
}

function stamp() {
  smallest = 99;
  const s = size(), lines = state.lines.slice(0, s.lines).map(l => l.trim()), b = state.border;
  if (!s.round) {
    const pad = b === 2 ? 2.4 : b ? 1.9 : .5;
    const frame = (i, t) => `<rect x="${i}" y="${i}" width="${s.w - 2 * i}" height="${s.h - 2 * i}" rx="${Math.max(.2, 1 - i / 2)}" fill="none" stroke="currentColor" stroke-width="${t}"/>`;
    return (b ? frame(.3, .5) : '') + (b === 2 ? frame(1.2, .22) : '') + block(pad, pad, s.w - 2 * pad, s.h - 2 * pad, lines.filter(Boolean));
  }
  const R = s.round / 2, ring = (r, t) => `<circle cx="${R}" cy="${R}" r="${r}" fill="none" stroke="currentColor" stroke-width="${t}"/>`;
  let out = (b ? ring(R - .3, .5) : '') + (b === 2 ? ring(R - 1.2, .22) : '');
  const [top, bottom, ...middle] = lines, edge = R - (b === 2 ? 2 : b ? 1.4 : .4);
  // One letter size for both curved lines, small enough for the longer one
  const spaced = l => width(l) + l.length * .05;
  let fs = s.round * .115;
  const room = f => Math.PI * (edge - f * .75) * (top && bottom ? .82 : 1.3);
  for (const l of [top, bottom]) while (l && fs > .4 && spaced(l) * fs > room(fs)) fs -= .03;
  const r = edge - fs * .75, r2 = edge;
  const arc = (id, rad, sweep, l) => `<path id="${id}" fill="none" d="M${n(R - rad)} ${R}A${n(rad)} ${n(rad)} 0 0 ${sweep} ${n(R + rad)} ${R}"/>` + (l.length ? (smallest = Math.min(smallest, fs * .7), `<text text-anchor="middle" style="font:${esc(css(n(fs) + 'px'))};letter-spacing:.05em"><textPath href="#${id}" startOffset="50%">${esc(l)}</textPath></text>`) : '');
  if (top) out += arc('arcTop', r, 1, top);
  if (bottom) out += arc('arcBottom', r2, 0, bottom);
  const free = top || bottom ? r - 1 : edge;
  if (b && (top || bottom) && free > 5) out += ring(free + .4, .22);
  return out + block(R - free * .78, R - free * .55, free * 1.56, free * 1.1, middle.filter(Boolean), true);
}

const DEFS = `<defs><filter id="tint" x="0" y="0" width="1" height="1"><feFlood flood-color="INK"/><feComposite in2="SourceAlpha" operator="in"/></filter>
<filter id="print" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.7" numOctaves="2" seed="4" result="t"/><feColorMatrix in="t" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2 2.2" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter></defs>`;
function draw(svg, withRuler) {
  const s = size(), w = s.w || s.round, h = s.h || s.round, room = withRuler ? 16 : 10;
  const W = Math.max(w + room, (h + room) * 1.5), H = W / 1.5, off = withRuler ? 4 : 0;
  const x = (W + off - w) / 2, y = (H + off - h) / 2;
  let marks = '';
  if (withRuler) {
    for (let i = 0; i <= W - x; i++) marks += `<path d="M${n(x + i)} 0v${i % 10 ? i % 5 ? 1 : 1.6 : 2.4}"/>`;
    for (let i = 0; i <= H - y; i++) marks += `<path d="M0 ${n(y + i)}h${i % 10 ? i % 5 ? 1 : 1.6 : 2.4}"/>`;
    marks = `<g stroke="#77747f" stroke-width=".12">${marks}</g><g fill="#5b5966" style="font:2px Archivo,Arial,sans-serif">`;
    for (let i = 0; i < W - x - 3; i += 10) marks += `<text x="${n(x + i + .5)}" y="4">${i}${i ? '' : ' mm'}</text>`;
    for (let i = 10; i < H - y - 1; i += 10) marks += `<text x="2.7" y="${n(y + i + .7)}">${i}</text>`;
    marks += '</g>';
  }
  svg.setAttribute('viewBox', `0 0 ${n(W)} ${n(H)}`);
  // Ids must be unique on the page, so the small copy gets its own
  let body = DEFS.replace('INK', ink()[1]) + marks + `<g transform="translate(${n(x)} ${n(y)})" color="${ink()[1]}" fill="${ink()[1]}" filter="url(#print)">${stamp()}</g>`;
  if (!withRuler) body = body.replace(/(id="|url\(#|href="#)(tint|print|arcTop|arcBottom)/g, '$1$2-mini');
  svg.innerHTML = body;
}

// ---- Page
const chips = (id, names, now) => $(id).innerHTML = names.map((x, i) => `<button type="button" id="${id}-${i}" data-set="${id}" data-i="${i}" aria-pressed="${i === now}"${id === 'font' ? ` style="font:${esc(FONTS[i][1].replace('%s', '17px'))}"` : ''}>${id === 'ink' ? `<i style="--i:${SHOP.inks[i][1]}"></i>` : ''}${esc(x)}</button>`).join('');
const label = i => size().round ? ['Around the top', 'Around the bottom'][i] || `Middle, line ${i - 1}` : `Line ${i + 1}`;
function drawLines() {
  state.lines = state.lines.slice(0, Math.max(1, state.lines.length));
  $('lines').innerHTML = state.lines.map((l, i) => `<div class="field"><label for="line-${i}">${label(i)}${i >= size().lines ? ' (does not fit this size)' : ''}</label><input id="line-${i}" data-line="${i}" maxlength="60" value="${esc(l)}">${state.lines.length > 1 ? `<button type="button" data-drop="${i}" aria-label="Remove ${esc(label(i).toLowerCase())}">×</button>` : ''}</div>`).join('');
  $('addLine').hidden = state.lines.length >= size().lines;
}
function show() {
  document.documentElement.style.setProperty('--c', ink()[1]);
  draw($('preview'), true); 
  const s = size(), used = state.lines.filter(l => l.trim()), extra = state.lines.slice(s.lines).some(l => l.trim());
  $('preview').setAttribute('aria-label', `Your stamp: ${used.join(', ') || 'no text yet'}`);
  $('sizeText').textContent = `${type().name}, ${sizeName(s).toLowerCase()}, ${ink()[0].toLowerCase()} ink`;
  const small = smallest < SHOP.smallestLetter;
  $('warn').hidden = !small && !extra;
  $('warn').textContent = extra ? `This size fits ${s.lines} lines. Choose a bigger one or remove a line.` : `The smallest letters are only ${smallest.toFixed(1)} mm tall and may not print clearly. Choose a bigger size or shorten the text.`;
  draw($('mini'), false);
  $('logoOff').hidden = !state.logo; $('signOff').hidden = !state.sign;
  $('summary').innerHTML = details().map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('');
  try { localStorage.stampDesign = JSON.stringify(state); } catch {}
}
const details = () => [['Stamp', type().name], ['Size', sizeName(size())], ['Text', state.lines.slice(0, size().lines).filter(l => l.trim()).join(' / ') || 'No text'], ['Lettering', FONTS[state.font][0]], ['Border', BORDERS[state.border]], ['Ink', ink()[0]], ['Logo', state.logo ? state.logo.name : 'No'], ['Signature', state.sign ? state.sign.name : 'No']];
function all() {
  chips('type', SHOP.types.map(x => x.name), state.type); chips('size', type().sizes.map(sizeName), state.size);
  chips('font', FONTS.map(f => f[0]), state.font); chips('border', BORDERS, state.border); chips('ink', SHOP.inks.map(i => i[0]), state.ink);
  drawLines(); show();
}

// ---- Logo and signature: keep the dark parts, cut the empty edges
function mask(source, w, h, name) {
  const k = Math.min(1, 600 / Math.max(w, h)), c = document.createElement('canvas');
  c.width = Math.max(1, w * k | 0); c.height = Math.max(1, h * k | 0);
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(source, 0, 0, c.width, c.height);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
  let clear = 0; for (let i = 3; i < p.length; i += 4) clear += p[i] < 40;
  const cutOut = clear > p.length / 4 * .05; // already has a see-through background
  let x1 = c.width, y1 = c.height, x2 = -1, y2 = -1;
  for (let i = 0; i < p.length; i += 4) {
    const dark = 1 - (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / 255;
    const a = cutOut ? p[i + 3] : Math.max(0, Math.min(1, (dark - .3) * 3)) * p[i + 3];
    p[i] = p[i + 1] = p[i + 2] = 0; p[i + 3] = a;
    if (a > 60) { const x = i / 4 % c.width, y = i / 4 / c.width | 0; x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y); y2 = Math.max(y2, y); }
  }
  if (x2 - x1 < 2 || y2 - y1 < 2) return null;
  const o = document.createElement('canvas'); o.width = x2 - x1 + 1; o.height = y2 - y1 + 1;
  o.getContext('2d').putImageData(d, -x1, -y1);
  return { src: o.toDataURL('image/png'), r: o.width / o.height, name };
}
async function load(input, key, hint) {
  const f = input.files[0]; input.value = ''; if (!f) return;
  const url = URL.createObjectURL(f), img = new Image();
  try {
    img.src = url; await img.decode();
    const m = mask(img, img.naturalWidth || 400, img.naturalHeight || 400, f.name);
    if (!m) { $(hint).textContent = 'Nothing dark enough to print was found. Try a picture with more contrast.'; return; }
    state[key] = m; $(hint).textContent = `${f.name} is on your stamp.`; show();
  } catch { $(hint).textContent = 'This file would not open. Please try a JPG or PNG.'; }
  finally { URL.revokeObjectURL(url); }
}
$('logoFile').onchange = e => load(e.target, 'logo', 'logoHint');
$('signFile').onchange = e => { wipe(); load(e.target, 'sign', 'signHint'); };

const pad = $('pad'), pen = pad.getContext('2d', { willReadFrequently: true });
let last = null;
const wipe = () => pen.clearRect(0, 0, pad.width, pad.height);
const spot = e => { const b = pad.getBoundingClientRect(); return [(e.clientX - b.left) * pad.width / b.width, (e.clientY - b.top) * pad.height / b.height]; };
const stroke = (a, b) => { pen.lineWidth = 9; pen.lineCap = 'round'; pen.beginPath(); pen.moveTo(...a); pen.lineTo(...b); pen.stroke(); };
pad.onpointerdown = e => { if (state.sign && state.sign.name !== 'Drawn') wipe(); pad.setPointerCapture(e.pointerId); last = spot(e); stroke(last, last); };
pad.onpointermove = e => { if (last) { const p = spot(e); stroke(last, p); last = p; } };
pad.onpointerup = pad.onpointercancel = () => { if (!last) return; last = null; const m = mask(pad, pad.width, pad.height, 'Drawn'); if (m) { state.sign = m; show(); } };
function demoSignature() {
  wipe(); pen.lineWidth = 8; pen.lineCap = pen.lineJoin = 'round';
  pen.stroke(new Path2D('M95 120C150 105 190 60 160 45 110 25 60 110 105 125 60 135 50 205 110 195 165 185 190 150 215 110 235 70 262 30 245 28 222 30 205 190 235 188 262 184 268 128 290 130 305 135 262 192 298 186 330 180 328 128 352 132 340 160 335 186 352 184 372 160 380 126 402 134 398 160 392 188 416 182 440 172 452 150 470 120M520 200C530 150 545 90 560 50 590 25 640 50 620 85 605 112 575 118 558 116M600 180C600 150 615 130 640 134 660 140 625 190 655 184 680 178 700 150 740 128'));
  return mask(pad, pad.width, pad.height, 'Drawn');
}

// ---- Clicks and typing
$('controls').onsubmit = e => e.preventDefault();
$('controls').addEventListener('input', e => { const i = e.target.dataset.line; if (i != null) { state.lines[i] = e.target.value; show(); } });
$('controls').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.set) {
    const key = b.dataset.set, was = size(); state[key] = +b.dataset.i;
    if (key === 'type') { // keep the shape and pick the nearest size
      const area = s => (s.w || s.round) * (s.h || s.round), same = type().sizes.map((s, i) => [!!s.round === !!was.round ? 0 : 1, Math.abs(area(s) - area(was)), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      state.size = same[0][2];
    }
    all(); $(b.id)?.focus();
  }
  if (b.dataset.drop) { state.lines.splice(b.dataset.drop, 1); drawLines(); show(); $('line-0').focus(); }
  if (b.dataset.example) { const { demoSign, ...x } = clone(EXAMPLES[b.dataset.example]); wipe(); state = { ...clone(EMPTY), ...x, sign: demoSign ? demoSignature() : null }; all(); }
});
$('addLine').onclick = () => { state.lines.push(''); drawLines(); show(); $(`line-${state.lines.length - 1}`).focus(); };
$('logoOff').onclick = () => { state.logo = null; $('logoHint').textContent = 'Logo removed.'; show(); };
$('signOff').onclick = () => { state.sign = null; wipe(); $('signHint').textContent = 'Signature removed.'; show(); };
let timer;
$('reset').onclick = () => { before = state; state = { ...clone(EMPTY), ink: state.ink }; wipe(); all(); $('toast').hidden = false; clearTimeout(timer); timer = setTimeout(() => $('toast').hidden = true, 8000); };
$('undo').onclick = () => { state = before; $('toast').hidden = true; all(); };

// ---- Quote
$('ask').onsubmit = e => {
  e.preventDefault();
  const v = id => $(id).value.trim(), q = +v('qty');
  const [bad, why] = !v('name') ? ['name', 'Please enter your name.'] : !v('reach') ? ['reach', 'Please leave a phone number or an email.'] : !(Number.isInteger(q) && q > 0 && q < 1000) ? ['qty', 'Please enter a number from 1 to 999.'] : !details()[2][1].replace('No text', '') && !state.logo && !state.sign ? ['line-0', 'Your stamp is empty. Add some text, a logo or a signature.'] : [];
  $('askError').textContent = why || ''; if (bad) return $(bad).focus();
  const by = e.submitter?.value || 'whatsapp';
  const text = [`Hello, I'd like a price for ${q === 1 ? 'a stamp' : q + ' stamps'}.`, '', ...details().map(([a, b]) => `${a}: ${b}`), ...(state.logo || state.sign ? ['', 'I will attach the pictures here.'] : []), ...(v('note') ? ['', v('note')] : []), '', v('name'), v('reach')].join('\n');
  if (!SHOP.demo) return void window.open(by === 'email' ? `mailto:${SHOP.email}?subject=${encodeURIComponent('Stamp price')}&body=${encodeURIComponent(text)}` : `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(text)}`, '_blank');
  $('sentWhere').textContent = `This is a sample, so nothing was sent. In a real shop this message would open in ${by === 'email' ? 'your email' : 'WhatsApp'}:`;
  $('sentText').textContent = text; $('sent').showModal();
};
$('sentClose').onclick = () => $('sent').close();

// ---- Fixed parts
const ART = {
  self: '<path d="M70 60h100v24H70z" fill="var(--c)"/><path d="M148 60h22v24h-22z" fill="#0003"/><path d="M80 84h80v34H80z" fill="#c9c7d2"/><path d="M142 84h18v34h-18z" fill="#0002"/><path d="M52 112h136a8 8 0 0 1 8 8v76H44v-76a8 8 0 0 1 8-8z" fill="#2b2934"/><path d="M168 112h20a8 8 0 0 1 8 8v76h-28z" fill="#0005"/><path d="M60 128h92v40H60z" fill="#fff"/><path d="M68 140h76M68 149h60M68 158h68" stroke="var(--c)" stroke-width="4"/><path d="M44 186h152v10H44z" fill="var(--c)"/>',
  pre: '<path d="M92 34h56a14 14 0 0 1 14 14v74H78V48a14 14 0 0 1 14-14z" fill="#2b2934"/><path d="M138 34h10a14 14 0 0 1 14 14v74h-24z" fill="#0005"/><path d="M88 54h42v6H88z" fill="#fff5"/><path d="M66 122h108v42H66z" fill="var(--c)"/><path d="M146 122h28v42h-28z" fill="#0003"/><path d="M58 164h124v32H58z" fill="#c9c7d2"/><path d="M152 164h30v32h-30z" fill="#0002"/>',
  rubber: '<path d="M120 26c26 0 36 18 32 38-4 18-16 24-16 44 0 16 10 24 10 40H94c0-16 10-24 10-40 0-20-12-26-16-44-4-20 6-38 32-38z" fill="#b9793f"/><path d="M124 26c24 1 32 18 28 38-4 18-16 24-16 44 0 16 10 24 10 40h-20c4-40-8-50-2-76 4-20 6-34 0-46z" fill="#8f5829"/><path d="M50 148h140v30H50z" fill="#c98a4d"/><path d="M160 148h30v30h-30z" fill="#8f5829"/><path d="M54 178h132v18H54z" fill="var(--c)"/>' };
$('typeList').innerHTML = SHOP.types.map((x, i) => `<article><svg viewBox="0 0 240 210" aria-hidden="true"><path d="M30 196h180l20 10H10z" fill="#0002"/>${ART[x.art]}</svg><h3>${esc(x.name)}</h3><p>${esc(x.text)}</p><p class="sizes">${x.sizes.map(s => s.round ? `round ${s.round}` : `${s.w} × ${s.h}`).join(', ')} mm</p><button type="button" class="btn" data-go="${i}">Design this stamp</button></article>`).join('');
$('typeList').onclick = e => { const b = e.target.closest('[data-go]'); if (b) { $(`type-${b.dataset.go}`).click(); $('design').scrollIntoView(); } };
$('examples').innerHTML = Object.keys(EXAMPLES).map(k => `<button type="button" data-example="${k}">${k}</button>`).join('');
$('shopName').textContent = $('fName').textContent = SHOP.name;
$('fContact').textContent = `${SHOP.phone}, ${SHOP.email}. ${SHOP.hours}.`;
all();
document.fonts?.load && Promise.all(FONTS.map(f => document.fonts.load(f[1].replace('%s', '20px')))).then(show, () => {}); // measure again with the real letters
}
