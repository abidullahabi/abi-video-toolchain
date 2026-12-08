// Collegeblock-Animationen (DESIGN.md 21, Vorlage seit 08.12.2026). Nach <Projekt>/broll/broll.js kopieren und Szenen ergänzen.
// Regeln: absolute Zeiten, keine Callbacks, Anfangszustand im DOM. Tempo nach DESIGN.md 21 (Abdullah: „etwas zu schnell“ war 0,4 s je Zug).
// Vorbilder mit Zeichnungen, Folien, Karten und Chat: projects/Mein-Lernsystem-furs-Semester-2026-12-07/broll/broll.js
(function () {
const S = window.BROLL_SZENEN = window.BROLL_SZENEN || {};
const INK = '#2743B0', ROT = '#DC342B', MK = { gelb: '#FFE45A', mint: '#93F0C4', rosa: '#FFADD2', orange: '#FFC46E' };
const NS = 'http://www.w3.org/2000/svg';
const neu = (eltern, html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); const e = t.content.firstElementChild; eltern.appendChild(e); return e; };
let nr = 0;

// ---------- Blatt ----------
// Blatt fährt von unten herein, am Ende nach oben hinaus. Die Tinte „lebt“: Filter wechselt achtmal je Sekunde die Körnung.
function blatt(tl, buehne, b, o = {}) {
  const id = 'boil' + (++nr);
  const bl = neu(buehne, `<div class="bl"><div class="bl-p"><svg width="0" height="0" style="position:absolute"><filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence id="${id}t" type="fractalNoise" baseFrequency="0.014" numOctaves="2" seed="1" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter></svg><div class="welt"></div></div></div>`);
  const w = bl.querySelector('.welt');
  for (let k = 0, t = b.start; t < b.end; t += 2 / 15, k++) tl.set('#' + id + 't', { attr: { seed: 1 + (k * 7) % 5 } }, t);
  tl.fromTo(bl, { y: 2060, rotation: o.drehung ?? 5 }, { y: 0, rotation: 0, duration: 0.62, ease: 'power3.out', immediateRender: false }, b.start);
  bl.style.transform = 'translateY(2060px)';
  if (!o.ohneAusgang) tl.to(bl, { y: -2080, rotation: -3, duration: 0.45, ease: 'power2.in' }, b.end - 0.45);
  const svg = (klasse, z) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('width', 1080); s.setAttribute('height', 1920); s.setAttribute('viewBox', '0 0 1080 1920'); s.setAttribute('class', klasse); s.style.zIndex = z; if (klasse === 'tinte') s.style.filter = `url(#${id})`; w.appendChild(s); return s; };
  return { bl, w, marker: svg('mk', 1), tinte: svg('tinte', 2), filter: id };
}
function pfad(svg, d, o = {}) {
  const p = document.createElementNS(NS, 'path');
  for (const [k, v] of Object.entries({ d, fill: 'none', stroke: o.farbe || INK, 'stroke-width': o.dicke || 9, 'stroke-linecap': o.kappe || 'round', 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 2', 'stroke-dashoffset': o.fertig ? 0 : 1 })) p.setAttribute(k, v);
  p.style.opacity = o.fertig ? (o.deck ?? 1) : 0; p._deck = o.deck ?? 1; svg.appendChild(p); return p;
}
const zieh = (tl, p, t, d, ease = 'none') => { tl.set(p, { opacity: p._deck }, t); tl.fromTo(p, { attr: { 'stroke-dashoffset': 1 } }, { attr: { 'stroke-dashoffset': 0 }, duration: d, ease, immediateRender: false }, t); };
// Handschrift: x, y = linke obere Ecke; breite = gemessene Breite (für Stift und Zentrieren)
function schrift(w, text, x, y, groesse, o = {}) {
  const e = neu(w, `<div class="hw ${o.klasse || ''}" style="left:${x}px;top:${y}px;font-size:${groesse}px;z-index:${o.z || 3};${o.dreh ? `transform:rotate(${o.dreh}deg);` : ''}${o.mitte ? 'transform:translateX(-50%)' + (o.dreh ? ` rotate(${o.dreh}deg)` : '') + ';' : ''}"><span style="clip-path:${o.fertig ? 'inset(-30% -8% -30% -5%)' : 'inset(-30% 108% -30% -5%)'}">${text}</span></div>`);
  e._i = e.firstElementChild; return e;
}
const schreib = (tl, e, t, d) => tl.fromTo(e._i, { clipPath: 'inset(-30% 108% -30% -5%)' }, { clipPath: 'inset(-30% -8% -30% -5%)', duration: d, ease: 'none', immediateRender: false }, t);

// ---------- Stift ----------
function stift(w) {
  return neu(w, `<div class="stift" style="transform:translate(1300px,1900px)"><svg width="420" height="420" viewBox="0 0 420 420" style="left:0;top:0;position:absolute;filter:drop-shadow(10px 16px 8px rgba(20,24,40,.28))"><g transform="rotate(52)"><path d="M0 0 L26 -7 L26 7 Z" fill="#8B8F98"/><path d="M26 -8 L70 -18 L70 18 L26 8 Z" fill="#E9C98E"/><rect x="70" y="-19" width="250" height="38" fill="#2B49C2"/><rect x="70" y="-19" width="250" height="10" fill="#5B78EA"/><rect x="70" y="9" width="250" height="10" fill="#1C3297"/><rect x="320" y="-21" width="46" height="42" rx="6" fill="#1C3297"/><rect x="320" y="-21" width="46" height="11" rx="5" fill="#3E5AD0"/></g></svg></div>`);
}
const stiftHin = (tl, s, x, y, t, d = 0.22) => tl.to(s, { x, y, duration: d, ease: 'power2.inOut' }, t);
function stiftPfad(tl, s, p, t, d) { const L = p.getTotalLength(), n = Math.max(4, Math.round(d * 30)); for (let i = 1; i <= n; i++) { const q = p.getPointAtLength(L * i / n); tl.to(s, { x: q.x, y: q.y, duration: d / n, ease: 'none' }, t + d * (i - 1) / n); } }
function stiftText(tl, s, x, y, breite, hoehe, t, d) { const n = Math.max(6, Math.round(d * 24)); for (let i = 1; i <= n; i++) tl.to(s, { x: x + breite * i / n, y: y + hoehe * (i % 2 ? 0.28 : 0.82), duration: d / n, ease: 'sine.inOut' }, t + d * (i - 1) / n); }

// Kapiteltitel oben links, mit Textmarker unterstrichen. breite = gemessene Breite des Textes in Gochi Hand.
function titel(k, fertig, text = '1. Überblick', breite = 592, groesse = 128, farbe = 'gelb') {
  const m = pfad(k.marker, `M 166 ${258 + groesse * .88} C ${150 + breite * .3} ${258 + groesse * .81}, ${150 + breite * .7} ${258 + groesse * .88}, ${150 + breite + 14} ${258 + groesse * .79}`, { farbe: MK[farbe], dicke: groesse * .42, kappe: 'butt', fertig });
  return { m, t: schrift(k.w, text, 150, 258, groesse, { klasse: 'schw', fertig }) };
}
const titelAn = (tl, ti, t) => { schreib(tl, ti.t, t, 0.62); zieh(tl, ti.m, t + 0.46, 0.42, 'power1.out'); };
// Pfeilspitze am Ende eines Pfads (zwei kurze Striche), gezeichnet sobald der Pfad fertig ist
function spitze(tl, svg, p, t, o = {}) {
  const L = p.getTotalLength(), a = p.getPointAtLength(L), b = p.getPointAtLength(Math.max(0, L - 14)), w = Math.atan2(a.y - b.y, a.x - b.x), g = o.groesse || 30;
  return [0.62, -0.62].map(d => { const q = pfad(svg, `M ${a.x - g * Math.cos(w - d)} ${a.y - g * Math.sin(w - d)} L ${a.x} ${a.y}`, o); zieh(tl, q, t, 0.08); return q; });
}

// ---------- Beispielszene ----------
// zeilen: [Text, Zeit, gemessene Breite in px]. design-plan.json: "broll": [{ "id": "br-beispiel", "start": 10, "end": 18, "daten": { "titel": 10.5, "zeilen": [["Überblick", 11.6, 390], ["Verstehen", 13.2, 442], ["Wiederholen", 14.8, 552]] }, "momente": [12.8, 17] }]
S['br-beispiel'] = function (tl, buehne, b) {
  const z = b.daten, k = blatt(tl, buehne, b), w = k.w;
  titelAn(tl, titel(k, false, 'Mein System', 620), z.titel);
  z.zeilen.forEach(([text, t, breite], i) => {
    const y = 520 + i * 190;
    schreib(tl, schrift(w, (i + 1) + '.', 160, y, 104, { klasse: 'rotst' }), t, 0.3);
    schreib(tl, schrift(w, text, 270, y, 104), t + 0.25, 0.6);
    const m = pfad(k.marker, `M 262 ${y + 88} C ${262 + breite * .3} ${y + 80}, ${262 + breite * .7} ${y + 92}, ${282 + breite} ${y + 82}`, { farbe: Object.values(MK)[i % 4], dicke: 44, kappe: 'butt' });
    zieh(tl, m, t + 0.8, 0.45, 'power1.out');
  });
};
})();
