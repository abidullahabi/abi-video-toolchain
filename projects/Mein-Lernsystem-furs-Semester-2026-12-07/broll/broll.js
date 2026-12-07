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
  tl.fromTo(bl, { y: 2060, rotation: o.drehung ?? 5 }, { y: 0, rotation: 0, duration: 0.5, ease: 'power3.out', immediateRender: false }, b.start);
  bl.style.transform = 'translateY(2060px)';
  if (!o.ohneAusgang) tl.to(bl, { y: -2080, rotation: -3, duration: 0.36, ease: 'power2.in' }, b.end - 0.36);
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

function titel(k, fertig) {
  const m = pfad(k.marker, 'M 168 372 C 320 362, 520 372, 742 360', { farbe: MK.gelb, dicke: 54, kappe: 'butt', fertig });
  return { m, t: schrift(k.w, '1. Überblick', 150, 258, 128, { klasse: 'schw', fertig }) };
}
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
  const ti = titel(k); schreib(tl, ti.t, z.titel, 0.42); zieh(tl, ti.m, z.titel + 0.34, 0.3, 'power1.out');
  // Folien klatschen aufs Blatt
  const lage = [[330, 640, -9], [720, 600, 7], [520, 860, -3], [300, 960, 11], [790, 930, -8], [560, 590, 4], [410, 800, -13], [700, 1080, 6], [540, 900, -5]];
  const fo = lage.map((l, i) => folie(w, i === 8 ? 0 : (i * 2 + 1) % 5, 430, 10 + i));
  fo.forEach((e, i) => {
    const [x, y, r] = lage[i], p = bei(e, x, y), t = z.fallen + i * 0.075;
    e.style.opacity = 0;
    tl.set(e, { opacity: 1 }, t);
    tl.fromTo(e, { x: p.x + (i % 2 ? 160 : -160), y: p.y + 520, rotation: r * 3.4, scale: 1.5 }, { x: p.x, y: p.y, rotation: r, scale: 1, duration: 0.3, ease: 'power2.out', immediateRender: false }, t);
    const q = bei(e, HAUFEN.x + (i % 3 - 1) * 14, HAUFEN.y - i * 3);   // zusammenschieben zum Stapel unten
    tl.to(e, { x: q.x, y: q.y, rotation: (i % 2 ? 1 : -1) * (2 + i % 4 * 1.6), scale: 0.6, duration: 0.44, ease: 'power3.inOut' }, z.sammeln + (8 - i) * 0.02);
  });
  const viel = schrift(w, '214 Folien', 150, 1424, 88, { klasse: 'schw' }); schreib(tl, viel, z.viel, 0.34);
  // Mindmap zeichnen: Thema in die Mitte, vier Äste, Nummern mit leeren Linien
  const s = stift(w), el = pfad(k.tinte, ELLIPSE, { dicke: 9 });
  stiftHin(tl, s, C.x - 130, C.y - C.ry + 10, z.zeichnen - 0.3, 0.3);
  zieh(tl, el, z.zeichnen, 0.32); stiftPfad(tl, s, el, z.zeichnen, 0.32);
  const th = schrift(w, 'Thema', C.x, C.y - 66, 112, { klasse: 'schw', mitte: true }); schreib(tl, th, z.zeichnen + 0.22, 0.26);
  let t = z.zeichnen + 0.38;
  AESTE.forEach((a, j) => {
    const p = pfad(k.tinte, a.d, { dicke: 9 }), d = 0.1, q = p.getPointAtLength(0); stiftHin(tl, s, q.x, q.y, t - 0.06, 0.06); zieh(tl, p, t, d); stiftPfad(tl, s, p, t, d);
    const pl = platz(k, a); schreib(tl, pl.zahl, t + 0.1, 0.08); zieh(tl, pl.kreis, t + 0.12, 0.14); zieh(tl, pl.linie, t + 0.16, 0.16); t += d + 0.07;
  });
  stiftHin(tl, s, 1300, 1700, t + 0.02, 0.4);
  // „ein großes, ganzes Bild“: gerahmt wie ein Bild
  const ra = pfad(k.tinte, RAHMEN, { dicke: 10 }), ra2 = pfad(k.tinte, RAHMEN2, { dicke: 6 }), ge = GEHRUNG.map(d => pfad(k.tinte, d, { dicke: 6 }));
  zieh(tl, ra, z.rahmen, 0.5, 'power1.inOut'); zieh(tl, ra2, z.rahmen + 0.22, 0.46, 'power1.inOut'); ge.forEach((p, i) => zieh(tl, p, z.rahmen + 0.6 + i * 0.05, 0.08));
  tl.to([ra, ra2, ...ge], { opacity: 0, duration: 0.18, ease: 'none' }, z.lernen - 0.1);
  // „nicht einfach drauf loslernen“: eine Folie kommt groß heran, alles wird angestrichen, rot durchgekreuzt
  const g = folie(w, 0, 900, 30), g0 = bei(g, HAUFEN.x, HAUFEN.y), g1 = bei(g, 540, 800); g.style.opacity = 0;
  tl.set(g, { opacity: 1 }, z.lernen);
  tl.fromTo(g, { ...g0, rotation: 8, scale: 0.28 }, { ...g1, rotation: -2.2, scale: 1, duration: 0.42, ease: 'power3.out', immediateRender: false }, z.lernen);
  [...g.querySelectorAll('.fo-z i')].forEach((m, i) => tl.fromTo(m, { scaleX: 0, skewX: -8 }, { scaleX: 1, skewX: -8, duration: 0.1, ease: 'power1.out', immediateRender: false }, z.marker + i * 0.085));
  const kreuz = neu(w, '<svg class="kreuz" width="1080" height="1920" viewBox="0 0 1080 1920" style="z-index:40"></svg>');
  const k1 = pfad(kreuz, 'M 168 566 C 380 700, 640 870, 918 1026', { farbe: ROT, dicke: 26 }), k2 = pfad(kreuz, 'M 914 570 C 690 710, 420 890, 160 1032', { farbe: ROT, dicke: 26 });
  zieh(tl, k1, z.kreuz, 0.13, 'power2.out'); zieh(tl, k2, z.kreuz + 0.16, 0.13, 'power2.out');
  tl.to([g, kreuz], { rotation: '+=1.4', duration: 0.06, yoyo: true, repeat: 3, ease: 'sine.inOut' }, z.kreuz + 0.14);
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
  schreib(tl, mark, z.thema, 0.46); stiftText(tl, s, C.x - 225, C.y - 50, 450, 90, z.thema, 0.46);
  stiftHin(tl, s, 1300, 1700, z.thema + 0.5, 0.4);
  // Stapel: neun Folien, je Ast fliegen welche an ihren Platz
  const fo = Array.from({ length: 9 }, (_, i) => { const e = folie(w, i === 8 ? 0 : (i * 2 + 1) % 5, 258, 10 + i), q = bei(e, HAUFEN.x + (i % 3 - 1) * 14, HAUFEN.y - i * 3), r = (i % 2 ? 1 : -1) * (2 + i % 4 * 1.6); gsap.set(e, { x: q.x, y: q.y, rotation: r }); return e; });
  const teil = [[8, 7], [6, 5], [4, 3], [2, 1, 0]], ebene = AESTE.map(() => []);
  AESTE.forEach((a, j) => {
    const t = z.aeste[j], p = pfad(k.tinte, a.d, { fertig: true }), pl = platz(k, a, true), mitteX = a.x + 45 + a.b / 2;
    teil[j].forEach((i, m) => { const e = fo[i], q = bei(e, mitteX, a.y + 46), t0 = t - 0.42 + m * 0.09; tl.to(e, { x: q.x, duration: 0.46, ease: 'power1.in' }, t0); tl.to(e, { y: q.y, duration: 0.46, ease: 'power2.out' }, t0); tl.to(e, { scale: 0.34, rotation: (m % 2 ? 1 : -1) * 14, duration: 0.46, ease: 'power2.in' }, t0); tl.to(e, { opacity: 0, duration: 0.1, ease: 'none' }, t0 + 0.4); });
    const mk = pfad(k.marker, `M ${a.x - 8} ${a.y + 48} C ${a.x + a.b * .3} ${a.y + 42}, ${a.x + a.b * .7} ${a.y + 54}, ${a.x + a.b + 106} ${a.y + 46}`, { farbe: MK[a.farbe], dicke: 78, kappe: 'butt' });
    const name = schrift(w, a.text, a.x + 88, a.y + 2, GR);
    tl.to(pl.linie, { opacity: 0, duration: 0.1, ease: 'none' }, t + 0.1);
    zieh(tl, mk, t, 0.28, 'power2.out'); schreib(tl, name, t + 0.1, 0.36);
    ebene[j].push(p, pl.kreis, pl.zahl, pl.linie, mk, name);
    a.kinder.forEach(([txt, x, y, d], m) => { const l = pfad(k.tinte, d, { dicke: 6 }), e = schrift(w, txt, x, y, 52, { mitte: true }), tk = t + 0.56 + m * 0.2; zieh(tl, l, tk, 0.1); schreib(tl, e, tk + 0.08, 0.2); ebene[j].push(l, e); });
  });
  // 214 Folien → 4 Kapitel
  const st = pfad(k.tinte, 'M 144 1486 C 240 1474, 380 1490, 528 1474', { farbe: ROT, dicke: 11 }); zieh(tl, st, z.fertig, 0.2, 'power1.out');
  const mk4 = pfad(k.marker, 'M 584 1478 C 680 1468, 800 1482, 930 1468', { farbe: MK.gelb, dicke: 72, kappe: 'butt' }), vier = schrift(w, '4 Kapitel', 594, 1424, 88, {});
  zieh(tl, mk4, z.fertig + 0.18, 0.26, 'power2.out'); schreib(tl, vier, z.fertig + 0.22, 0.34);
  // „mit dem ersten Strang“: die anderen treten zurück, der erste wird nachgezogen
  const rest = [...ebene.slice(1).flat(), viel, st, mk4, vier, ell, mark].filter(e => e !== undefined);
  ebene.slice(1).forEach((_, j) => { const pl = ebene[j + 1][3]; rest.splice(rest.indexOf(pl), 1); });   // leere Linien sind schon weg
  tl.to(rest, { opacity: 0.16, duration: 0.4, ease: 'power1.inOut' }, z.strang);
  const dick = pfad(k.marker, AESTE[0].d, { farbe: MK.gelb, dicke: 40 }); zieh(tl, dick, z.strang + 0.1, 0.4, 'power1.out');
  tl.fromTo(w, { scale: 1, transformOrigin: '330px 560px' }, { scale: 1.34, x: 106, y: 184, duration: 1.5, ease: 'power2.inOut', immediateRender: false }, z.strang);
};
})();
