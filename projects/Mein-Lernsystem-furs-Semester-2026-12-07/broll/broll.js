// Animationen „Mein Lernsystem“ (Abi 07.12.2026). Regeln: absolute Zeiten, keine Callbacks, Anfangszustand im DOM.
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

// ---------- Vorlesungsfolien ----------
const FUSS = n => `<div class="fo-fuss"><span>Vorlesung Marketing</span><span>Folie ${n} von 214</span></div>`;
const FOLIEN = [
  `<div class="fo-kopf">1.1 Grundbegriffe des Marketing</div><div class="fo-text">${[['p', 'Marketing: Ausrichtung des gesamten Unternehmens auf'], ['w', 'die Bedürfnisse des Marktes (vgl. Kap. 1.4 und 3.2)'], ['p', 'Abgrenzung im engeren und im weiteren Sinne'], ['p', 'Marketing-Mix: Product, Price, Place, Promotion'], ['p', 'Kaufentscheidung: extensiv, limitiert, habitualisiert'], ['p', 'Ökonomische und psychografische Marketingziele'], ['p', 'Segmentierung, Zielmarkt, Positionierung'], ['p', 'Weitere 14 Definitionen siehe Zusatzliteratur']].map(([k, t]) => `<span class="fo-z ${k}">${t}<i></i></span>`).join('')}</div>${FUSS(1)}`,
  `<div class="fo-kopf">3.2 Kanäle im Vergleich</div><svg width="960" height="390" viewBox="0 0 960 390"><g fill="#3D6FD1"><rect x="90" y="190" width="110" height="160"/><rect x="250" y="120" width="110" height="230"/><rect x="410" y="60" width="110" height="290"/><rect x="570" y="150" width="110" height="200" fill="#9DB7EA"/><rect x="730" y="230" width="110" height="120" fill="#9DB7EA"/></g><path d="M60 350H900" stroke="#23262F" stroke-width="4"/></svg>${FUSS(87)}`,
  `<div class="fo-kopf">2.4 SWOT-Analyse</div><div class="fo-sw"><div>Stärken</div><div>Schwächen</div><div>Chancen</div><div>Risiken</div></div>${FUSS(52)}`,
  `<div class="fo-kopf">4.1 Das AIDA-Modell</div><svg width="960" height="390" viewBox="0 0 960 390"><g fill="#1F3A6E"><path d="M200 24H760L700 104H260Z"/><path d="M272 116H688L632 196H328Z" fill="#3D6FD1"/><path d="M340 208H620L572 288H388Z" fill="#6E95E0"/><path d="M400 300H560L528 372H432Z" fill="#9DB7EA"/></g></svg>${FUSS(131)}`,
  `<div class="fo-kopf">5.3 Definition: Marke</div><div class="fo-def"><b>Marke</b>Vorstellungsbild, das Menschen mit einem Produkt verbinden und das es von anderen unterscheidet.</div>${FUSS(178)}`,
];
function folie(w, typ, breite, z) { const e = neu(w, `<div class="fo" style="width:${breite}px;height:${breite * 0.5625}px;z-index:${z}"><div class="fo-in" style="transform:scale(${breite / 960})">${FOLIEN[typ]}</div></div>`); e._b = breite; e._h = breite * 0.5625; return e; }
// Mittelpunkt x/y → linke obere Ecke
const bei = (e, x, y) => ({ x: x - e._b / 2, y: y - e._h / 2 });

// ---------- Mindmap ----------
// Breiten gemessen mit Gochi Hand (Schriftgröße 76); Nummer im Kreis links, Name rechts daneben.
const C = { x: 540, y: 826, rx: 292, ry: 106 };
const GR = 76;
const AESTE = [
  { nr: 1, text: 'Strategien', farbe: 'gelb', x: 138, y: 522, b: 350, d: 'M 376 738 C 330 716, 306 676, 318 622', kinder: [['Zielgruppe', 300, 428, 'M 330 520 C 322 508, 314 500, 304 490'], ['Preis', 516, 428, 'M 470 520 C 480 508, 490 500, 502 490']] },
  { nr: 2, text: 'Kanäle', farbe: 'mint', x: 676, y: 522, b: 227, d: 'M 706 738 C 776 716, 826 682, 828 622', kinder: [['TikTok', 722, 428, 'M 800 520 C 786 508, 770 500, 750 490'], ['E-Mail', 910, 428, 'M 876 520 C 884 508, 890 500, 898 490']] },
  { nr: 3, text: 'Theorien', farbe: 'rosa', x: 138, y: 984, b: 276, d: 'M 366 914 C 318 930, 296 950, 292 980', kinder: [['AIDA', 206, 1106, 'M 250 1082 C 242 1092, 234 1100, 224 1110'], ['4 P', 352, 1106, 'M 318 1082 C 326 1092, 332 1100, 342 1110']] },
  { nr: 4, text: 'Definitionen', farbe: 'orange', x: 440, y: 1084, b: 389, d: 'M 720 910 C 778 950, 772 1020, 716 1078', kinder: [['Marke', 596, 1200, 'M 650 1178 C 644 1184, 636 1192, 624 1204'], ['Nutzen', 806, 1200, 'M 752 1178 C 760 1184, 768 1192, 780 1204']] },
];
const ELLIPSE = `M ${C.x - 130} ${C.y - C.ry + 10} C ${C.x + 120} ${C.y - C.ry - 30}, ${C.x + C.rx + 18} ${C.y - 70}, ${C.x + C.rx} ${C.y + 4} C ${C.x + C.rx - 6} ${C.y + C.ry + 12}, ${C.x - C.rx + 10} ${C.y + C.ry + 30}, ${C.x - C.rx} ${C.y + 4} C ${C.x - C.rx - 6} ${C.y - 74}, ${C.x - 70} ${C.y - C.ry - 22}, ${C.x + 80} ${C.y - C.ry - 6}`;
const RAHMEN = 'M 124 410 L 1006 404 L 1012 1222 L 118 1228 Z', RAHMEN2 = 'M 148 434 L 982 428 L 988 1198 L 142 1204 Z';
const GEHRUNG = ['M 124 410 L 148 434', 'M 1006 404 L 982 428', 'M 1012 1222 L 988 1198', 'M 118 1228 L 142 1204'];
const HAUFEN = { x: 742, y: 1476 };   // Folienstapel unten

function titel(k, fertig, text = '1. Überblick', breite = 592, groesse = 128, farbe = 'gelb') {
  const m = pfad(k.marker, `M 166 ${258 + groesse * .88} C ${150 + breite * .3} ${258 + groesse * .81}, ${150 + breite * .7} ${258 + groesse * .88}, ${150 + breite + 14} ${258 + groesse * .79}`, { farbe: MK[farbe], dicke: groesse * .42, kappe: 'butt', fertig });
  return { m, t: schrift(k.w, text, 150, 258, groesse, { klasse: 'schw', fertig }) };
}
const titelAn = (tl, ti, t) => { schreib(tl, ti.t, t, 0.62); zieh(tl, ti.m, t + 0.46, 0.42, 'power1.out'); };
// Nummer im Kreis und leere Linie, auf die später der Name kommt
function platz(k, a, fertig) {
  const kx = a.x + 36, ky = a.y + 48;
  const kreis = pfad(k.tinte, `M ${kx - 6} ${ky - 36} C ${kx + 30} ${ky - 40}, ${kx + 42} ${ky + 8}, ${kx + 22} ${ky + 30} C ${kx - 4} ${ky + 48}, ${kx - 44} ${ky + 26}, ${kx - 36} ${ky - 8} C ${kx - 30} ${ky - 34}, ${kx + 2} ${ky - 44}, ${kx + 16} ${ky - 34}`, { dicke: 6, fertig });
  const linie = pfad(k.tinte, `M ${a.x + 90} ${a.y + 84} C ${a.x + 90 + a.b * .3} ${a.y + 80}, ${a.x + 90 + a.b * .7} ${a.y + 87}, ${a.x + 90 + a.b} ${a.y + 82}`, { dicke: 6, fertig });
  const zahl = schrift(k.w, a.nr, kx, ky - 37, 64, { klasse: 'schw', mitte: true, fertig });
  return { kreis, linie, zahl };
}

// ---------- Szene 1: Folienberg wird Mindmap, dann „nicht einfach drauflos“ ----------
S['br-folien'] = function (tl, buehne, b) {
  const z = b.daten, k = blatt(tl, buehne, b), w = k.w;
  titelAn(tl, titel(k), z.titel);
  // Folien klatschen aufs Blatt
  const lage = [[330, 640, -9], [720, 600, 7], [520, 860, -3], [300, 960, 11], [790, 930, -8], [560, 590, 4], [410, 800, -13], [700, 1080, 6], [540, 900, -5]];
  const fo = lage.map((l, i) => folie(w, i === 8 ? 0 : (i * 2 + 1) % 5, 430, 10 + i));
  fo.forEach((e, i) => {
    const [x, y, r] = lage[i], p = bei(e, x, y), t = z.fallen + i * 0.1;
    e.style.opacity = 0;
    tl.set(e, { opacity: 1 }, t);
    tl.fromTo(e, { x: p.x + (i % 2 ? 160 : -160), y: p.y + 520, rotation: r * 3.4, scale: 1.5 }, { x: p.x, y: p.y, rotation: r, scale: 1, duration: 0.42, ease: 'power2.out', immediateRender: false }, t);
    const q = bei(e, HAUFEN.x + (i % 3 - 1) * 14, HAUFEN.y - i * 3);   // zusammenschieben zum Stapel unten
    tl.to(e, { x: q.x, y: q.y, rotation: (i % 2 ? 1 : -1) * (2 + i % 4 * 1.6), scale: 0.6, duration: 0.6, ease: 'power3.inOut' }, z.sammeln + (8 - i) * 0.025);
  });
  const viel = schrift(w, '214 Folien', 150, 1424, 88, { klasse: 'schw' }); schreib(tl, viel, z.viel, 0.5);
  // Mindmap zeichnen: Thema in die Mitte, vier Äste, Nummern mit leeren Linien
  const s = stift(w), el = pfad(k.tinte, ELLIPSE, { dicke: 9 });
  stiftHin(tl, s, C.x - 130, C.y - C.ry + 10, z.zeichnen - 0.3, 0.3);
  zieh(tl, el, z.zeichnen, 0.5); stiftPfad(tl, s, el, z.zeichnen, 0.5);
  const th = schrift(w, 'Thema', C.x, C.y - 66, 112, { klasse: 'schw', mitte: true }); schreib(tl, th, z.zeichnen + 0.36, 0.36);
  let t = z.zeichnen + 0.6;
  AESTE.forEach((a, j) => {
    const p = pfad(k.tinte, a.d, { dicke: 9 }), d = 0.14, q = p.getPointAtLength(0); stiftHin(tl, s, q.x, q.y, t - 0.08, 0.08); zieh(tl, p, t, d); stiftPfad(tl, s, p, t, d);
    const pl = platz(k, a); schreib(tl, pl.zahl, t + 0.14, 0.1); zieh(tl, pl.kreis, t + 0.16, 0.2); zieh(tl, pl.linie, t + 0.22, 0.24); t += d + 0.1;
  });
  stiftHin(tl, s, 1300, 1700, t + 0.02, 0.4);
  // „ein großes, ganzes Bild“: gerahmt wie ein Bild
  const ra = pfad(k.tinte, RAHMEN, { dicke: 10 }), ra2 = pfad(k.tinte, RAHMEN2, { dicke: 6 }), ge = GEHRUNG.map(d => pfad(k.tinte, d, { dicke: 6 }));
  zieh(tl, ra, z.rahmen, 0.62, 'power1.inOut'); zieh(tl, ra2, z.rahmen + 0.24, 0.56, 'power1.inOut'); ge.forEach((p, i) => zieh(tl, p, z.rahmen + 0.74 + i * 0.05, 0.1));
  tl.to([ra, ra2, ...ge], { opacity: 0, duration: 0.18, ease: 'none' }, z.lernen - 0.1);
  // „nicht einfach drauf loslernen“: eine Folie kommt groß heran, alles wird angestrichen, rot durchgekreuzt
  const g = folie(w, 0, 900, 30), g0 = bei(g, HAUFEN.x, HAUFEN.y), g1 = bei(g, 540, 800); g.style.opacity = 0;
  tl.set(g, { opacity: 1 }, z.lernen);
  tl.fromTo(g, { ...g0, rotation: 8, scale: 0.28 }, { ...g1, rotation: -2.2, scale: 1, duration: 0.5, ease: 'power3.out', immediateRender: false }, z.lernen);
  [...g.querySelectorAll('.fo-z i')].forEach((m, i) => tl.fromTo(m, { scaleX: 0, skewX: -8 }, { scaleX: 1, skewX: -8, duration: 0.13, ease: 'power1.out', immediateRender: false }, z.marker + i * 0.11));
  const kreuz = neu(w, '<svg class="kreuz" width="1080" height="1920" viewBox="0 0 1080 1920" style="z-index:40"></svg>');
  const k1 = pfad(kreuz, 'M 168 566 C 380 700, 640 870, 918 1026', { farbe: ROT, dicke: 26 }), k2 = pfad(kreuz, 'M 914 570 C 690 710, 420 890, 160 1032', { farbe: ROT, dicke: 26 });
  zieh(tl, k1, z.kreuz, 0.18, 'power2.out'); zieh(tl, k2, z.kreuz + 0.22, 0.18, 'power2.out');
  tl.to([g, kreuz], { rotation: '+=1.4', duration: 0.06, yoyo: true, repeat: 3, ease: 'sine.inOut' }, z.kreuz + 0.2);
};

// ---------- Szene 2: aus „Thema?“ wird Marketing, Ast für Ast; 214 Folien → 4 Kapitel; erster Strang ----------
S['br-mindmap'] = function (tl, buehne, b) {
  const z = b.daten, k = blatt(tl, buehne, b, { drehung: -4 }), w = k.w;
  titel(k, true);
  const viel = schrift(w, '214 Folien', 150, 1424, 88, { klasse: 'schw', fertig: true });
  const ell = pfad(k.tinte, ELLIPSE, { fertig: true });
  const frage = schrift(w, 'Thema?', C.x, C.y - 66, 112, { klasse: 'rotst', mitte: true, fertig: true });
  tl.fromTo(frage._i, { rotation: -3, transformOrigin: '50% 60%' }, { rotation: 3, duration: 0.2, yoyo: true, repeat: 3, ease: 'sine.inOut', immediateRender: false }, b.start + 0.4);
  tl.to(frage._i, { scale: 0, duration: 0.16, ease: 'power2.in' }, z.thema - 0.16);
  const s = stift(w), mark = schrift(w, 'Marketing', C.x, C.y - 66, 108, { mitte: true });
  stiftHin(tl, s, C.x - 225, C.y + 20, z.thema - 0.28, 0.28);
  schreib(tl, mark, z.thema, 0.62); stiftText(tl, s, C.x - 225, C.y - 50, 450, 90, z.thema, 0.62);
  stiftHin(tl, s, 1300, 1700, z.thema + 0.66, 0.5);
  // Stapel: neun Folien, je Ast fliegen welche an ihren Platz
  const fo = Array.from({ length: 9 }, (_, i) => { const e = folie(w, i === 8 ? 0 : (i * 2 + 1) % 5, 258, 10 + i), q = bei(e, HAUFEN.x + (i % 3 - 1) * 14, HAUFEN.y - i * 3), r = (i % 2 ? 1 : -1) * (2 + i % 4 * 1.6); gsap.set(e, { x: q.x, y: q.y, rotation: r }); return e; });
  const teil = [[8, 7], [6, 5], [4, 3], [2, 1, 0]], ebene = AESTE.map(() => []);
  AESTE.forEach((a, j) => {
    const t = z.aeste[j], p = pfad(k.tinte, a.d, { fertig: true }), pl = platz(k, a, true), mitteX = a.x + 45 + a.b / 2;
    teil[j].forEach((i, m) => { const e = fo[i], q = bei(e, mitteX, a.y + 46), t0 = t - 0.56 + m * 0.11; tl.to(e, { x: q.x, duration: 0.6, ease: 'power1.in' }, t0); tl.to(e, { y: q.y, duration: 0.6, ease: 'power2.out' }, t0); tl.to(e, { scale: 0.34, rotation: (m % 2 ? 1 : -1) * 14, duration: 0.6, ease: 'power2.in' }, t0); tl.to(e, { opacity: 0, duration: 0.12, ease: 'none' }, t0 + 0.52); });
    const mk = pfad(k.marker, `M ${a.x - 8} ${a.y + 48} C ${a.x + a.b * .3} ${a.y + 42}, ${a.x + a.b * .7} ${a.y + 54}, ${a.x + a.b + 106} ${a.y + 46}`, { farbe: MK[a.farbe], dicke: 78, kappe: 'butt' });
    const name = schrift(w, a.text, a.x + 88, a.y + 2, GR);
    tl.to(pl.linie, { opacity: 0, duration: 0.1, ease: 'none' }, t + 0.1);
    zieh(tl, mk, t, 0.4, 'power2.out'); schreib(tl, name, t + 0.14, 0.5);
    ebene[j].push(p, pl.kreis, pl.zahl, pl.linie, mk, name);
    a.kinder.forEach(([txt, x, y, d], m) => { const l = pfad(k.tinte, d, { dicke: 6 }), e = schrift(w, txt, x, y, 52, { mitte: true }), tk = t + 0.74 + m * 0.26; zieh(tl, l, tk, 0.14); schreib(tl, e, tk + 0.1, 0.3); ebene[j].push(l, e); });
  });
  // 214 Folien → 4 Kapitel
  const st = pfad(k.tinte, 'M 144 1486 C 240 1474, 380 1490, 528 1474', { farbe: ROT, dicke: 11 }); zieh(tl, st, z.fertig, 0.3, 'power1.out');
  const mk4 = pfad(k.marker, 'M 584 1478 C 680 1468, 800 1482, 930 1468', { farbe: MK.gelb, dicke: 72, kappe: 'butt' }), vier = schrift(w, '4 Kapitel', 594, 1424, 88, {});
  zieh(tl, mk4, z.fertig + 0.28, 0.36, 'power2.out'); schreib(tl, vier, z.fertig + 0.34, 0.44);
  // „mit dem ersten Strang“: die anderen treten zurück, der erste wird nachgezogen
  const rest = [...ebene.slice(1).flat(), viel, st, mk4, vier, ell, mark].filter(e => e !== undefined);
  ebene.slice(1).forEach((_, j) => { const pl = ebene[j + 1][3]; rest.splice(rest.indexOf(pl), 1); });   // leere Linien sind schon weg
  tl.to(rest, { opacity: 0.16, duration: 0.4, ease: 'power1.inOut' }, z.strang);
  const dick = pfad(k.marker, AESTE[0].d, { farbe: MK.gelb, dicke: 40 }); zieh(tl, dick, z.strang + 0.1, 0.4, 'power1.out');
  tl.fromTo(w, { scale: 1, transformOrigin: '330px 560px' }, { scale: 1.34, x: 106, y: 184, duration: 1.9, ease: 'power2.inOut', immediateRender: false }, z.strang);
};

// Pfeilspitze am Ende eines Pfads (zwei kurze Striche), gezeichnet sobald der Pfad fertig ist
function spitze(tl, svg, p, t, o = {}) {
  const L = p.getTotalLength(), a = p.getPointAtLength(L), b = p.getPointAtLength(Math.max(0, L - 14)), w = Math.atan2(a.y - b.y, a.x - b.x), g = o.groesse || 30;
  return [0.62, -0.62].map(d => { const q = pfad(svg, `M ${a.x - g * Math.cos(w - d)} ${a.y - g * Math.sin(w - d)} L ${a.x} ${a.y}`, o); zieh(tl, q, t, 0.08); return q; });
}
const GRUEN = '#1C9A57';

// ---------- Zeugnis ----------
S['br-zeugnis'] = function (tl, buehne, b) {
  const z = b.daten, k = blatt(tl, buehne, b), w = k.w;
  titelAn(tl, titel(k, false, 'Meine Noten', 640), b.start + 0.4);
  const A = neu(w, '<div class="zs" style="width:930px;z-index:10"><div style="height:679px;clip-path:polygon(0.4% 0.6%,34% 0,68% 0.7%,99.6% 0.2%,100% 46%,99.3% 99.5%,52% 100%,0.2% 99.2%,0 40%)"><img src="assets/broll/zeugnis-1.jpg"><i style="left:248px;top:622px;width:462px;height:42px"></i></div></div>');
  const B = neu(w, '<div class="zs" style="width:960px;z-index:12"><div style="height:611px;clip-path:polygon(0 0.5%,41% 0,100% 0.8%,99.6% 55%,100% 99.4%,60% 100%,0.5% 99.3%,0.2% 48%)"><img src="assets/broll/zeugnis-2.jpg">' +
    [508, 543.5, 579.5, 616, 652, 688, 760, 822].map(y => `<i style="left:722px;top:${((y - 288) * 1.1034 - 19).toFixed(0)}px;width:222px;height:36px"></i>`).join('') + '</div></div>');
  gsap.set(A, { x: 78, y: 446, rotation: -1.6 });
  tl.fromTo(A.querySelector('i'), { scaleX: 0, skewX: -6 }, { scaleX: 1, skewX: -6, duration: 0.42, ease: 'power1.out', immediateRender: false }, z.gesamt);
  B.style.opacity = 0; tl.set(B, { opacity: 1 }, z.noten);
  tl.to(A, { x: -150, y: 560, rotation: -7, duration: 0.6, ease: 'power3.inOut' }, z.noten);
  tl.fromTo(B, { x: 1150, y: 620, rotation: 9, transformOrigin: '100% 50%' }, { x: 40, y: 540, rotation: 0.8, duration: 0.6, ease: 'power3.out', immediateRender: false }, z.noten);
  [...B.querySelectorAll('i')].forEach((m, i) => tl.fromTo(m, { scaleX: 0, skewX: -6 }, { scaleX: 1, skewX: -6, duration: 0.16, ease: 'power1.out', immediateRender: false }, z.marker + i * 0.13));
  tl.to(B, { scale: 1.2, x: 0, duration: b.end - z.marker, ease: 'sine.inOut' }, z.marker);
};

// ---------- Folie für Folie ----------
S['br-folie'] = function (tl, buehne, b) {
  const z = b.daten, k = blatt(tl, buehne, b), w = k.w;
  titelAn(tl, titel(k, false, '2. Folie für Folie', 826), b.start + 0.4);
  // Stapel von Kapitel 1 unten
  [1, 3, 4, 0].forEach((typ, i) => { const e = folie(w, typ, 258, 10 + i), q = bei(e, HAUFEN.x + (i % 3 - 1) * 14, HAUFEN.y - i * 4); gsap.set(e, { x: q.x, y: q.y, rotation: (i % 2 ? 1 : -1) * (2 + i) }); });
  pfad(k.marker, 'M 144 1480 C 240 1470, 380 1484, 490 1470', { farbe: MK.gelb, dicke: 76, kappe: 'butt', fertig: true }); schrift(w, 'Kapitel 1', 150, 1424, 88, { klasse: 'schw', fertig: true });
  // eine Folie kommt groß aufs Blatt
  const g = folie(w, 2, 800, 30), g0 = bei(g, HAUFEN.x, HAUFEN.y - 16), g1 = bei(g, 540, 660); g.style.opacity = 0;
  tl.set(g, { opacity: 1 }, z.folie);
  tl.fromTo(g, { ...g0, rotation: 7, scale: 0.32 }, { ...g1, rotation: -1.2, scale: 1, duration: 0.65, ease: 'power3.out', immediateRender: false }, z.folie);
  // lesen: ein gelbes Band wandert von oben nach unten
  const band = neu(g, '<div style="position:absolute;left:0;top:72px;width:100%;height:74px;background:#FFE23A;mix-blend-mode:multiply;opacity:0"></div>');
  tl.set(band, { opacity: 0.75 }, z.lesen); tl.fromTo(band, { y: 0 }, { y: 262, duration: z.frage - z.lesen - 0.5, ease: 'sine.inOut', immediateRender: false }, z.lesen); tl.to(band, { opacity: 0, duration: 0.25 }, z.frage - 0.4);
  // „was habe ich verstanden?“
  const fr = schrift(w, 'Was habe ich verstanden?', 126, 946, 78, { klasse: 'rotst' }); schreib(tl, fr, z.frage, 1.0);
  const us = pfad(k.tinte, 'M 134 1046 C 340 1034, 640 1050, 960 1036', { farbe: ROT, dicke: 9 }); zieh(tl, us, z.frage + 0.95, 0.35, 'power1.out');
  // Folie zur Seite, gestrichelter Umriss bleibt
  const um = neu(w, '<svg class="um" width="1080" height="1920" viewBox="0 0 1080 1920" style="z-index:2;opacity:0"><rect x="140" y="436" width="800" height="450" fill="none" stroke="#8FA3D6" stroke-width="6" stroke-dasharray="26 20" stroke-linecap="round"/></svg>');
  tl.to(um, { opacity: 1, duration: 0.3, ease: 'none' }, z.weg + 0.2); tl.to(um, { opacity: 0, duration: 0.3, ease: 'none' }, z.laut - 0.1);
  tl.to(g, { x: 1180, y: 300, rotation: 18, duration: 0.65, ease: 'power2.in' }, z.weg);
  // laut erklären: Gesicht, Sprechblase, eigene Worte
  const ges = ['M 296 700 C 300 640, 250 596, 196 604 C 142 612, 122 668, 136 720 C 150 772, 210 796, 254 776 C 284 762, 296 730, 296 700'].map(d => pfad(k.tinte, d, { dicke: 9 })), aug = ['M 178 672 L 178 692', 'M 238 668 L 238 688'].map(d => pfad(k.tinte, d, { dicke: 13 })), mund = pfad(k.tinte, 'M 190 734 C 206 722, 236 722, 248 730 C 244 756, 200 762, 190 734', { dicke: 9 });
  ges.forEach(p => zieh(tl, p, z.laut - 0.35, 0.4)); aug.forEach((p, i) => zieh(tl, p, z.laut + 0.05 + i * 0.06, 0.06)); zieh(tl, mund, z.laut + 0.16, 0.14);
  const blase = pfad(k.tinte, 'M 372 690 C 366 660, 366 540, 378 500 C 392 470, 900 466, 944 486 C 972 506, 972 770, 944 800 C 900 820, 470 822, 392 802 C 376 790, 372 764, 372 742 L 318 722 Z', { dicke: 9 }); zieh(tl, blase, z.laut + 0.1, 0.5, 'power1.inOut');
  [['SWOT heißt:', 408, 508], ['Was kann ich gut?', 408, 606], ['Was kann schiefgehen?', 408, 696]].forEach(([t, x, y], i) => schreib(tl, schrift(w, t, x, y, i ? 56 : 62, { klasse: i ? '' : 'schw' }), z.laut + 0.5 + i * 0.36, 0.4));
  // Verstanden? Dann weiter. Nicht verstanden? Nochmal.
  const ja = pfad(k.tinte, 'M 148 1150 L 186 1190 L 252 1092', { farbe: GRUEN, dicke: 18 }); zieh(tl, ja, z.ja, 0.24, 'power1.out');
  const j1 = schrift(w, 'Ja', 280, 1092, 84, {}); j1.style.color = GRUEN; schreib(tl, j1, z.ja + 0.1, 0.16);
  schreib(tl, schrift(w, 'nächste Folie', 150, 1200, 58, {}), z.ja + 0.26, 0.36);
  const nein = pfad(k.tinte, 'M 648 1110 C 604 1084, 560 1112, 560 1152 C 560 1196, 620 1216, 652 1180', { farbe: ROT, dicke: 16 }); zieh(tl, nein, z.nein, 0.26, 'power1.out'); spitze(tl, k.tinte, nein, z.nein + 0.26, { farbe: ROT, dicke: 14, groesse: 34 });
  schreib(tl, schrift(w, 'Nein', 694, 1092, 84, { klasse: 'rotst' }), z.nein + 0.12, 0.2);
  schreib(tl, schrift(w, 'nochmal lesen', 560, 1200, 58, {}), z.nein + 0.3, 0.36);
};

// ---------- Wiederholen: die Schleife ----------
S['br-schleife'] = function (tl, buehne, b) {
  const z = b.daten, k = blatt(tl, buehne, b), w = k.w;
  titelAn(tl, titel(k, false, '3. Wiederholen', 796), b.start + 0.4);
  // Karteikarte mit Lücke in der Mitte
  const kk = neu(w, '<div class="kk" style="left:318px;top:610px;width:444px;height:372px;transform:rotate(-1.5deg);z-index:5"></div>');
  schrift(kk, 'SWOT', 30, -2, 58, { klasse: 'schw', fertig: true });
  [['S  Stärken', 76], ['W', 148], ['O  Chancen', 220], ['T  Risiken', 292]].forEach(([t, y]) => { const e = schrift(kk, t, 34, y, 58, { fertig: true }); e._i.style.whiteSpace = 'pre'; });
  const ks = neu(kk, '<svg width="444" height="372" viewBox="0 0 444 372" style="left:0;top:0;position:absolute;overflow:visible"></svg>');
  const strich = pfad(ks, 'M 96 208 L 360 206', { farbe: ROT, dicke: 6, fertig: true }), ring = pfad(ks, 'M 120 150 C 260 120, 420 142, 404 186 C 386 226, 120 238, 84 204 C 66 180, 90 158, 150 146', { farbe: ROT, dicke: 8 });
  zieh(tl, ring, z.luecke, 0.5, 'power1.inOut');
  const fuell = schrift(kk, 'Schwächen', 96, 148, 58, {}); schreib(tl, fuell, z.fuellen, 0.55); tl.to([ring, strich], { opacity: 0, duration: 0.25 }, z.fuellen + 0.5);
  // drei Stationen, dazwischen Pfeile
  const st = (t, x, y, bw, farbe, at) => { const m = pfad(k.marker, `M ${x - 16} ${y + 42} C ${x + bw * .3} ${y + 36}, ${x + bw * .7} ${y + 48}, ${x + bw + 18} ${y + 40}`, { farbe: MK[farbe], dicke: 72, kappe: 'butt' }); zieh(tl, m, at, 0.36, 'power2.out'); const e = schrift(w, t, x, y, 68, { klasse: 'schw' }); schreib(tl, e, at + 0.1, 0.42); };
  st('wiederholen', 362, 452, 356, 'gelb', z.s1); st('Lücke finden', 580, 1108, 337, 'rosa', z.s2); st('Lücke füllen', 150, 1108, 312, 'mint', z.s3);
  const P = ['M 752 496 C 890 560, 940 800, 842 1082', 'M 640 1216 C 540 1262, 420 1262, 356 1218', 'M 236 1082 C 136 800, 180 560, 322 498'].map(d => pfad(k.tinte, d, { dicke: 11 }));
  zieh(tl, P[0], z.p1, 0.7, 'power1.inOut'); spitze(tl, k.tinte, P[0], z.p1 + 0.7, { dicke: 11, groesse: 40 });
  zieh(tl, P[1], z.p2, 0.5, 'power1.inOut'); spitze(tl, k.tinte, P[1], z.p2 + 0.5, { dicke: 11, groesse: 40 });
  zieh(tl, P[2], z.p3, 0.6, 'power1.inOut'); spitze(tl, k.tinte, P[2], z.p3 + 0.6, { dicke: 11, groesse: 40 });
  // „in der Schleife“: der Stift fährt die Runde nach
  const s = stift(w); stiftHin(tl, s, 752, 496, z.runde - 0.35, 0.35);
  let t = z.runde; P.forEach((p, i) => { const d = [0.42, 0.26, 0.4][i], q = pfad(k.marker, p.getAttribute('d'), { farbe: MK.gelb, dicke: 34 }); zieh(tl, q, t, d); stiftPfad(tl, s, p, t, d); t += d + 0.04; });
};

// ---------- Wiederholen: Kapitel-Rhythmus auf derselben Mindmap ----------
S['br-rhythmus'] = function (tl, buehne, b) {
  const z = b.daten, k = blatt(tl, buehne, b, { drehung: -4 }), w = k.w;
  titel(k, true, '3. Wiederholen', 796);
  pfad(k.tinte, ELLIPSE, { fertig: true }); schrift(w, 'Marketing', C.x, C.y - 66, 108, { mitte: true, fertig: true });
  const grp = AESTE.map(a => {
    pfad(k.tinte, a.d, { fertig: true });
    const g = neu(w, `<div style="position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:${a.x + 45 + a.b / 2}px ${a.y + 48}px;z-index:4"><svg class="mk" width="1080" height="1920" viewBox="0 0 1080 1920"></svg><svg class="t" width="1080" height="1920" viewBox="0 0 1080 1920"></svg></div>`);
    const mk = pfad(g.children[0], `M ${a.x - 8} ${a.y + 48} C ${a.x + a.b * .3} ${a.y + 42}, ${a.x + a.b * .7} ${a.y + 54}, ${a.x + a.b + 106} ${a.y + 46}`, { farbe: MK[a.farbe], dicke: 78, kappe: 'butt', fertig: true, deck: 0.28 });
    const kl = { w: g, tinte: g.children[1] }; platz(kl, a, true).linie.style.opacity = 0; schrift(g, a.text, a.x + 88, a.y + 2, GR, { fertig: true }).style.zIndex = 5;
    return { g, mk };
  });
  // Sprünge: 1 → 2 → 1 → 3 → 4 → 2
  const bogen = { '1-2': 'M 430 500 C 520 420, 660 420, 752 500', '2-1': 'M 752 640 C 700 690, 560 700, 470 636', '1-3': 'M 196 630 C 96 730, 92 880, 170 968', '3-4': 'M 534 1030 C 600 1014, 640 1030, 668 1072', '4-2': 'M 900 1076 C 1010 960, 1010 740, 884 632' };
  const farbe = [null, 'gelb', 'mint', 'rosa', 'orange'], plaetze = [];
  let vorher = null;
  z.folge.forEach(([nr, t], i) => {
    const G = grp[nr - 1];
    if (i) { const p = pfad(k.tinte, bogen[`${z.folge[i - 1][0]}-${nr}`], { farbe: '#17192A', dicke: 11 }), d = 0.45; zieh(tl, p, t - d + 0.05, d, 'power1.inOut'); const sp = spitze(tl, k.tinte, p, t + 0.05, { farbe: '#17192A', dicke: 11, groesse: 36 }); if (vorher) tl.to(vorher, { opacity: 0.2, duration: 0.25 }, t - d); vorher = [p, ...sp]; tl.to(grp[z.folge[i - 1][0] - 1].mk, { opacity: 0.28, duration: 0.25 }, t - 0.2); }
    tl.to(G.mk, { opacity: 1, duration: 0.2 }, t - 0.05);
    tl.fromTo(G.g, { scale: 1 }, { scale: 1.1, duration: 0.2, ease: 'power2.out', yoyo: true, repeat: 1, immediateRender: false }, t - 0.05);
    const pl = neu(w, `<div class="pl" style="left:${140 + i * 134}px;top:1408px;z-index:6;opacity:0"><svg width="108" height="108" viewBox="0 0 108 108" style="left:0;top:0;z-index:-1"><path d="M3 8 L104 2 L106 101 L5 106 Z" fill="${MK[farbe[nr]]}"/></svg>${nr}</div>`);
    tl.set(pl, { opacity: 1 }, t); tl.fromTo(pl, { scale: 0.4 }, { scale: 1, duration: 0.34, ease: 'back.out(1.8)', immediateRender: false }, t); plaetze.push([pl, nr]);
  });
  if (vorher) tl.to(vorher, { opacity: 0.2, duration: 0.3 }, z.rep - 0.2);
  tl.to(grp.map(g => g.mk), { opacity: 1, duration: 0.3 }, z.rep - 0.2);
  // „immer wieder diese Repetition“: die doppelten Kapitel hüpfen
  plaetze.filter(([, n]) => n < 3).forEach(([pl], i) => tl.to(pl, { y: -34, duration: 0.2, ease: 'power2.out', yoyo: true, repeat: 1 }, z.rep + i * 0.13));
};

// ---------- Klausurmodus: Zeitstrahl ----------
S['br-zeit'] = function (tl, buehne, b) {
  const z = b.daten, k = blatt(tl, buehne, b), w = k.w;
  titelAn(tl, titel(k, false, '4. Klausurmodus', 832), b.start + 0.35);
  const X = 220, li = pfad(k.tinte, `M ${X} 470 C ${X - 5} 700, ${X + 5} 900, ${X} 1150`, { dicke: 11 }); zieh(tl, li, z.linie, 0.8, 'power1.inOut'); spitze(tl, k.tinte, li, z.linie + 0.8, { dicke: 11, groesse: 42 });
  const strich = (y, t) => zieh(tl, pfad(k.tinte, `M ${X - 34} ${y} L ${X + 34} ${y - 2}`, { dicke: 11 }), t, 0.14);
  // Klausur unten
  const kl = neu(w, '<div class="klausur" style="left:150px;top:1168px;width:140px;height:92px;z-index:5"><svg width="140" height="92" viewBox="0 0 140 92" style="left:0;top:0"><path d="M18 24H90M18 46H122M18 68H104" stroke="#9AA3B8" stroke-width="7" stroke-linecap="round"/></svg></div>'); tl.fromTo(kl, { scale: 0.3, opacity: 0, rotation: -14 }, { scale: 1, opacity: 1, rotation: -3, duration: 0.4, ease: 'back.out(1.6)', immediateRender: false }, z.linie + 0.6); kl.style.opacity = 0;
  schreib(tl, schrift(w, 'Klausur', 324, 1164, 80, { klasse: 'rotst' }), z.linie + 0.75, 0.4);
  // 60 bis 40 Tage vorher
  strich(520, z.tage); strich(690, z.tage);
  const t60 = schrift(w, '60 Tage vorher', 300, 470, 84, {}), t40 = schrift(w, '40 Tage vorher', 300, 640, 84, {}); schreib(tl, t40, z.tage, 0.45); schreib(tl, t60, z.tage + 0.5, 0.45);
  const zone = pfad(k.marker, `M ${X} 506 L ${X} 704`, { farbe: MK.gelb, dicke: 84, kappe: 'butt' }); zieh(tl, zone, z.anfangen, 0.6, 'power1.out');
  const an = schrift(w, 'hier anfangen', 300, 560, 70, { klasse: 'rotst' }); schreib(tl, an, z.anfangen + 0.4, 0.5);
  // 1 Monat vorher: 80 %
  strich(880, z.monat); const t30 = schrift(w, '1 Monat vorher', 300, 828, 84, {}); schreib(tl, t30, z.monat, 0.5);
  const bal = neu(w, '<svg class="bal" width="1080" height="1920" viewBox="0 0 1080 1920" style="z-index:1"><rect class="f" x="304" y="946" width="376" height="96" fill="#93F0C4" style="mix-blend-mode:multiply"/></svg>'), f = bal.querySelector('.f'); tl.fromTo(f, { attr: { width: 0 } }, { attr: { width: 376 }, duration: 1.1, ease: 'power2.out', immediateRender: false }, z.achtzig + 0.25); f.setAttribute('width', 0);
  const rand = pfad(k.tinte, 'M 302 944 C 460 938, 640 946, 774 942 C 778 976, 776 1012, 774 1046 C 620 1050, 460 1042, 304 1046 C 300 1012, 300 976, 302 944', { dicke: 9 }); zieh(tl, rand, z.achtzig - 0.25, 0.5, 'power1.inOut');
  schreib(tl, schrift(w, '80 %', 356, 944, 88, { klasse: 'schw' }), z.achtzig + 0.4, 0.4);
  schreib(tl, schrift(w, 'sitzen', 798, 960, 66, {}), z.achtzig + 1.0, 0.3);
};

// ---------- Prompt zum Abfotografieren ----------
S['br-chat'] = function (tl, buehne, b) {
  const z = b.daten, k = blatt(tl, buehne, b), w = k.w;
  titelAn(tl, titel(k, false, 'Probeklausur-Prompt', 786, 92), b.start + 0.4);
  const w1 = t => t.split(' ').map(x => `<span class="wo" style="opacity:0">${x}</span>`).join(' ');
  const c = neu(w, `<div class="chat" style="left:100px;top:424px;width:840px;height:816px;z-index:5;transform:rotate(-0.6deg)"><div class="chat-kopf"><img src="assets/broll/claude.png" alt=""><span>Neuer Chat</span></div><div class="chat-anhang"><span><b>PDF</b>Folien</span><span><b>PDF</b>Altklausur</span></div><div class="chat-text"><p>${w1('Erstelle mir 3 Probeklausuren aus meinen Folien.')}</p><p class="l">${w1('– Eine pro Kapitel, 60 Minuten, 60 Punkte')}</p><p class="l">${w1('– Stil und Niveau wie in der Altklausur')}</p><p class="l">${w1('– Nur Stoff aus den Folien, nichts erfinden')}</p><p>${w1('Zeig mir die Lösungen erst, wenn ich alles beantwortet habe. Korrigiere dann streng: Punkte, Fehler und welche Folie ich nochmal lesen muss.')}</p></div><div class="klebe" style="left:-40px;top:-24px;transform:rotate(-9deg)"></div><div class="klebe" style="right:-40px;top:-22px;transform:rotate(8deg)"></div></div>`);
  const wo = [...c.querySelectorAll('.wo')], n = wo.length; wo.forEach((e, i) => tl.set(e, { opacity: 1 }, z.tippen + (z.fertig - z.tippen) * i / n));
  // Hinweis zum Abfotografieren
  const h = schrift(w, 'Screenshot machen!', 150, 1430, 76, { klasse: 'rotst' }); schreib(tl, h, z.fertig + 0.3, 0.6);
  const pf = pfad(k.tinte, 'M 800 1466 C 872 1450, 890 1390, 862 1300', { farbe: ROT, dicke: 10 }); zieh(tl, pf, z.fertig + 0.9, 0.4); const sp = spitze(tl, k.tinte, pf, z.fertig + 1.3, { farbe: ROT, dicke: 10, groesse: 36 });
  // „dann hast du schon eine Probeklausur“: Klausurbogen fällt aufs Blatt, Stoppuhr läuft
  const K = neu(w, `<div class="klausur" style="left:0;top:0;width:640px;height:760px;z-index:20;opacity:0"><div style="position:absolute;left:48px;top:44px;font-weight:900;font-size:56px;line-height:1">Probeklausur 1</div><div style="position:absolute;left:48px;top:116px;font-weight:600;font-size:30px;color:#5C6070">Kapitel 1: Strategien · 60 Punkte</div><svg width="640" height="760" viewBox="0 0 640 760" style="left:0;top:0"><path d="M48 176H592" stroke="#1C1D22" stroke-width="4"/></svg>${[['Aufgabe 1', 'Nenne die vier Felder der SWOT-Analyse.', 214], ['Aufgabe 2', 'Wende sie auf ein Café an.', 420], ['Aufgabe 3', 'Wähle eine Zielgruppe. Begründe.', 600]].map(([a, t, y]) => `<div style="position:absolute;left:48px;top:${y}px;font-weight:800;font-size:30px">${a}</div><div style="position:absolute;left:48px;top:${y + 42}px;font-weight:500;font-size:29px">${t}</div>`).join('')}<svg width="640" height="760" viewBox="0 0 640 760" style="left:0;top:0"><path d="M48 340H592M48 392H592M48 560H592M48 730H592" stroke="#C9D0DC" stroke-width="3"/></svg></div>`);
  tl.to([h, pf, ...sp], { opacity: 0, duration: 0.3 }, z.klausur); tl.set(K, { opacity: 1 }, z.klausur); tl.fromTo(K, { x: 420, y: 1500, rotation: 24, scale: 1.25 }, { x: 150, y: 456, rotation: -3, scale: 1, duration: 0.65, ease: 'power3.out', immediateRender: false }, z.klausur);
  const U = neu(w, '<svg class="uhr" width="360" height="400" viewBox="0 0 360 400" style="left:600px;top:870px;z-index:25;opacity:0"><circle cx="180" cy="220" r="150" fill="#fff" stroke="#2743B0" stroke-width="13"/><path d="M180 70V30M140 26H220M292 112L318 86" stroke="#2743B0" stroke-width="16" stroke-linecap="round" fill="none"/><g stroke="#2743B0" stroke-width="9" stroke-linecap="round"><path d="M180 92V112M308 220H288M180 348V328M52 220H72"/></g><path class="z" d="M180 220V118" stroke="#DC342B" stroke-width="13" stroke-linecap="round"/><circle cx="180" cy="220" r="15" fill="#DC342B"/></svg>');
  tl.set(U, { opacity: 1 }, z.uhr); tl.fromTo(U, { scale: 0.3, transformOrigin: '50% 55%' }, { scale: 1, duration: 0.4, ease: 'back.out(1.7)', immediateRender: false }, z.uhr);
  tl.fromTo(U.querySelector('.z'), { rotation: 0, svgOrigin: '180 220' }, { rotation: 250, svgOrigin: '180 220', duration: b.end - z.uhr, ease: 'none', immediateRender: false }, z.uhr + 0.2);
};

// ---------- AI-Counter (Abis Gag) und Liste, wofür man AI nutzt ----------
function zaehler(tl, buehne, an, aus, stufen, start) {
  const c = neu(buehne, `<div class="aic" style="opacity:0;z-index:60"><b>AI-Counter</b><span>${[start, ...stufen.map(x => x[0])].map(n => `<u>${n}</u>`).join('')}</span></div>`), u = [...c.querySelectorAll('u')];
  gsap.set(u[0], { y: 0 }); u.slice(1).forEach(e => gsap.set(e, { y: 140 })); u.forEach(e => { e.style.transform = ''; }); gsap.set(u[0], { y: 0 }); u.slice(1).forEach(e => gsap.set(e, { y: 140 }));
  tl.set(c, { opacity: 1 }, an); tl.fromTo(c, { scale: 0.4 }, { scale: 1, duration: 0.36, ease: 'back.out(1.7)', immediateRender: false }, an);
  stufen.forEach(([, t], i) => { tl.to(u[i], { y: -140, duration: 0.26, ease: 'power2.inOut' }, t); tl.to(u[i + 1], { y: 0, duration: 0.26, ease: 'power2.inOut' }, t); tl.to(c, { scale: 1.12, rotation: i % 2 ? 2 : -2, duration: 0.13, ease: 'power2.out', yoyo: true, repeat: 1 }, t + 0.06); });
  tl.to(c, { scale: 0.4, opacity: 0, duration: 0.24, ease: 'power2.in' }, aus - 0.24);
}
S['br-ai'] = function (tl, buehne, b) {
  const z = b.daten, k = blatt(tl, buehne, { start: z.blatt[0], end: z.blatt[1] }), w = k.w;
  titelAn(tl, titel(k, false, 'AI nutzen für', 648), z.blatt[0] + 0.4);
  const zeile = (i, t, at, hak, notiz) => {
    const y = 452 + i * 196, kasten = pfad(k.tinte, `M 152 ${y + 8} L 232 ${y + 4} L 236 ${y + 84} L 154 ${y + 88} Z`, { dicke: 9 }); zieh(tl, kasten, at, 0.3); schreib(tl, schrift(w, t, 276, y - 6, 88, { klasse: 'schw' }), at + 0.14, 0.55);
    zieh(tl, pfad(k.tinte, `M 166 ${y + 46} L 192 ${y + 74} L 262 ${y - 22}`, { farbe: GRUEN, dicke: 17 }), hak, 0.28, 'power1.out');
    if (notiz) { const e = schrift(w, notiz[0], 278, y + 88, 58, { klasse: notiz[2] || 'rotst' }); schreib(tl, e, notiz[1], 0.7); }
  };
  z.zeilen.forEach((r, i) => zeile(i, ...r));
  zaehler(tl, buehne, z.zaehler.an, z.zaehler.aus, z.zaehler.stufen, 0);
};
S['br-ai2'] = function (tl, buehne, b) { const z = b.daten.zaehler; zaehler(tl, buehne, z.an, z.aus, z.stufen, z.start); };
})();
