
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const H = document.documentElement;
const celu = () => innerWidth < 768;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('ver'); clearTimeout(t.k); t.k = setTimeout(() => t.classList.remove('ver'), 2400); }

/* ---------- menú y barra ---------- */
const menu = $('#menu'), ab = $('#abrirMenu');
let yMenu = 0;
const abrirMenu = () => { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('abierto')); ab.setAttribute('aria-expanded', 'true'); yMenu = scrollY; document.body.style.cssText = `position:fixed;top:-${yMenu}px;left:0;right:0`; setTimeout(() => $('#cerrarMenu').focus(), 300); };
const cerrarMenu = (irA) => {
  menu.classList.remove('abierto'); ab.setAttribute('aria-expanded', 'false'); document.body.style.cssText = ''; scrollTo({ top: yMenu, behavior: 'instant' });
  setTimeout(() => { if (!menu.classList.contains('abierto')) menu.hidden = true; }, 620);
  if (irA) setTimeout(() => $(irA)?.scrollIntoView({ behavior: reducir ? 'auto' : 'smooth' }), 60);
};
ab.onclick = abrirMenu; $('#cerrarMenu').onclick = () => cerrarMenu();
$$('#menu .menu__links a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); cerrarMenu(a.getAttribute('href')); }));
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (menu.classList.contains('abierto')) cerrarMenu(); else cerrarFicha(); });
const barra = $('#barra');
const onScroll = () => barra.classList.toggle('pasado', scrollY > innerHeight * .7);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* ---------- entradas al hacer scroll ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { threshold: .18 });
$$('.rv').forEach(el => io.observe(el));

/* ---------- WOW: el bicho brunch ---------- */
const PLATOS = [
  { n: 'Hola, soy el bicho.' },
  { opc: 'inf1', n: 'Primera infusión', d: 'Café de especialidad en taza de terracota. Elegí cómo la querés.', op: [['latte', 'Latte', 'latte145'], ['cappuccino', 'Cappuccino', 'cappu161'], ['flat-white', 'Flat white', 'flat102']] },
  { opc: 'inf2', n: 'Segunda infusión', d: 'La otra taza: puede ser igual o distinta.', op: [['latte', 'Latte', 'latte145'], ['cappuccino', 'Cappuccino', 'cappu161'], ['flat-white', 'Flat white', 'flat102']], ini: 1 },
  { n: 'Dos mini jugos', d: 'De naranja, exprimidos en el momento.', op: [['', 'Naranja', 'jugo122']] },
  { n: 'Avocado toast', d: 'Pan multicereal, palta, limón, queso crema, cherrys y semillas.', op: [['', 'Clásico', 'avo154']] },
  { opc: 'tostado', n: 'Tostado', d: 'De pan de molde, bien dorado y con el queso que se estira.', op: [['jyq', 'Jamón y queso', 'tost151'], ['qyt', 'Queso y tomate', 'tost151']] },
  { opc: 'hojaldre', n: 'Hojaldre a elección', d: 'Pan de chocolate o croissant, de la casa.', op: [['pan-chocolate', 'Pan de chocolate', 'pchoc146'], ['croissant', 'Croissant', 'croi194']] },
  { opc: 'roll', n: 'Un roll', d: 'Dulce (cinnamon del día) o salado (parmesano y panceta).', op: [['dulce', 'Dulce', 'roll173'], ['salado', 'Salado', 'roll173']] },
];
const N = PLATOS.length - 1;
const elec = PLATOS.map(p => p.ini || 0);
const esc_ = $('#escena'), cuerpo = $('#cuerpo'), cv = $('#rastro'), ctx = cv.getContext('2d');
let W = 0, Hh = 0, R = [], segs = [], P = [];
const dpr = Math.min(2, devicePixelRatio || 1);
function medir() {
  W = esc_.clientWidth; Hh = esc_.clientHeight; cv.width = W * dpr; cv.height = Hh * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const base = W < 640 ? Math.min(W / 5.2, Hh / 5, 80) : Math.min(W / 7.6, Hh / 3.2, 172);
  R = PLATOS.map((_, i) => i === 0 ? base * .52 : base * (.62 - .035 * (i - 1)));
}
function armar() {
  medir();
  cuerpo.innerHTML = PLATOS.map((p, i) => i === 0
    ? `<div class="seg cabeza" data-i="0" style="z-index:30" role="button" tabindex="0" aria-label="Cabeza del bicho: ver los platos"><svg viewBox="0 0 80 80" aria-hidden="true"><use href="#cabeza"/></svg></div>`
    : `<div class="seg" data-i="${i}" style="z-index:${30 - i}" role="button" tabindex="0" aria-label="${esc(p.n)}"><span class="pt i"></span><span class="pt d"></span><div class="plato"><img src="img/${p.op[elec[i]][2]}.webp" alt="" width="420" height="420" loading="lazy" draggable="false"></div></div>`).join('');
  segs = $$('.seg', cuerpo);
  segs.forEach((s, i) => { const d = R[i] * 2; s.style.width = d + 'px'; s.style.height = d + 'px'; });
  // arranca enroscado en una S suave, adentro de la escena
  colocar();
}
let tgt = { x: 0, y: 0 }, drag = false, quieto = false, t = 0, ultima = null, lado = 1, tilt = 0, enPantalla = false, last = 0;
// el bicho queda quieto, en una curva suave y centrada: así cada plato se toca fácil
function colocar() {
  const vert = W < 640, n = PLATOS.length;
  const gaps = PLATOS.map((_, i) => i ? (R[i - 1] + R[i]) * .86 : 0);
  const largo = gaps.reduce((a, b) => a + b, 0);
  // eje principal: de la cabeza a la cola, con margen para antenas, patitas y la pista de abajo
  const m0 = R[0] * (vert ? 2.6 : 1.6), L = vert ? Math.min(largo, Hh - m0 - 100) : Math.min(largo, W - 2 * m0);
  const cur = (u, A) => vert ? { x: W / 2 + Math.sin(u * Math.PI * 2) * A, y: m0 + u * L } : { x: W / 2 + L / 2 - u * L, y: Hh * .47 + Math.sin(u * Math.PI * 1.6 + .5) * A };
  const largoCurva = (A) => { let s = 0, p = cur(0, A); for (let k = 1; k <= 200; k++) { const q = cur(k / 200, A); s += Math.hypot(q.x - p.x, q.y - p.y); p = q; } return s; };
  // busca la amplitud de la onda para que el bicho entre justo en el eje
  let lo = 0, hi = vert ? W * .32 : Hh * .3;
  for (let it = 0; it < 24; it++) { const A = (lo + hi) / 2; largoCurva(A) < largo ? lo = A : hi = A; }
  const A = lo; P = [cur(0, A)];
  let s = 0, acum = 0, p = cur(0, A), k = 0;
  for (let i = 1; i < n; i++) { acum += gaps[i]; while (s < acum && k < 2000) { k++; const q = cur(k / 2000, A); s += Math.hypot(q.x - p.x, q.y - p.y); p = q; } P.push({ ...p }); }
  tgt = { ...P[0] };
}
function vagar(dt) { t += dt * .00042; const c = W < 640; tgt.x = W * (.5 + (c ? .24 : .3) * Math.sin(t * 1.3)); tgt.y = Hh * (.46 + (c ? .28 : .2) * Math.sin(t * 2.1 + 1)); }
function paso(now) {
  requestAnimationFrame(paso);
  if (!enPantalla) { last = now; return; }
  const dt = Math.min(50, now - (last || now)); last = now;
  const h = P[0]; let mov = 0, vx = 0;
  if (!quieto || drag) {
    const dx = tgt.x - h.x, dy = tgt.y - h.y, dist = Math.hypot(dx, dy), vmax = drag ? 18 : 1.6 * (dt / 16);
    if (dist > .5) { const k = Math.min(1, vmax / dist); h.x += dx * k; h.y += dy * k; mov = Math.min(dist, vmax); vx = dx * k; }
  }
  const m = R[0] + 8; h.x = Math.max(m, Math.min(W - m, h.x)); h.y = Math.max(m + R[0] * .4, Math.min(Hh - m, h.y));
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, g = (R[i - 1] + R[i]) * .86;
    b.x = a.x + dx / d * g; b.y = a.y + dy / d * g;
    const mm = R[i] * .7; b.x = Math.max(mm, Math.min(W - mm, b.x)); b.y = Math.max(mm, Math.min(Hh - mm, b.y));
  }
  esc_.classList.toggle('mueve', mov > .3);
  // huellas que se borran solas
  ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = 'rgba(0,0,0,.018)'; ctx.fillRect(0, 0, W, Hh); ctx.globalCompositeOperation = 'source-over';
  if (!ultima || Math.hypot(h.x - ultima.x, h.y - ultima.y) > 18) {
    if (ultima) { const ang = Math.atan2(h.y - ultima.y, h.x - ultima.x) + Math.PI / 2; lado *= -1; ctx.fillStyle = 'rgba(244,234,218,.32)'; ctx.beginPath(); ctx.arc(h.x + Math.cos(ang) * R[0] * .42 * lado, h.y + Math.sin(ang) * R[0] * .42 * lado, 3, 0, 7); ctx.fill(); }
    ultima = { x: h.x, y: h.y };
  }
  // la cabeza mira siempre de frente (la cara derecha) y se inclina apenas hacia donde va
  tilt += ((Math.max(-1, Math.min(1, vx / 2)) * 14) - tilt) * .12;
  for (let i = 0; i < P.length; i++) segs[i].style.transform = `translate(${P[i].x - R[i]}px,${P[i].y - R[i]}px)`;
  segs[0].firstElementChild.style.transform = `rotate(${tilt}deg)`;
}
let down = null;
const local = e => { const r = esc_.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
esc_.addEventListener('pointerdown', e => {
  const s = e.target.closest('.seg'); if (!s || e.target.closest('.ficha')) return;
  down = { i: +s.dataset.i, x: e.clientX, y: e.clientY, moved: false }; s.setPointerCapture(e.pointerId); e.preventDefault();
});
esc_.addEventListener('pointermove', e => {
  if (down) {
    if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) { down.moved = true; drag = true; quieto = false; cerrarFicha(); esc_.classList.add('agarrado', 'usada'); }
    if (drag) tgt = local(e);
  }
});
const soltar = () => { if (!down) return; if (down.moved) tgt = { ...P[0] }; if (!down.moved) abrirFicha(down.i || 1); drag = false; down = null; esc_.classList.remove('agarrado'); };
esc_.addEventListener('pointerup', soltar);
esc_.addEventListener('pointercancel', () => { drag = false; down = null; esc_.classList.remove('agarrado'); });
cuerpo.addEventListener('keydown', e => { const s = e.target.closest('.seg'); if (s && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abrirFicha(+s.dataset.i || 1); } });
new IntersectionObserver(es => { enPantalla = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(esc_);

const ficha = $('#ficha'), fFoto = $('#fFoto'); let actual = 1;
function pintar(i) {
  actual = i; const p = PLATOS[i], o = p.op[elec[i]];
  $('#fKick').textContent = `${i} de ${N}`; $('#fNom').textContent = p.n; $('#fDesc').textContent = p.d;
  const nuevo = `img/${o[2]}.webp`;
  if (!fFoto.src.endsWith(nuevo)) { fFoto.style.opacity = 0; const pre = new Image(); pre.onload = () => { fFoto.src = nuevo; fFoto.alt = o[1]; fFoto.style.opacity = 1; }; pre.src = nuevo; }
  $('#fChips').innerHTML = p.op.length > 1
    ? p.op.map((x, k) => `<button type="button" class="chip" aria-pressed="${k === elec[i]}" data-k="${k}">${esc(x[1])}</button>`).join('')
    : `<span class="chip" aria-pressed="true" style="display:inline-grid;place-items:center">${esc(o[1])}</span>`;
  segs.forEach(s => s.classList.toggle('activo', +s.dataset.i === i));
}
function abrirFicha(i) { quieto = true; esc_.classList.add('usada'); pintar(i); ficha.classList.add('abierta'); }
function cerrarFicha() { if (!ficha.classList.contains('abierta')) return; ficha.classList.remove('abierta'); segs.forEach(s => s.classList.remove('activo')); quieto = false; }
$('#fX').onclick = cerrarFicha;
$('#fSig').onclick = () => pintar(actual % N + 1);
$('#fAnt').onclick = () => pintar((actual + N - 2) % N + 1);
$('#fChips').addEventListener('click', e => {
  const b = e.target.closest('.chip[data-k]'); if (!b) return;
  elec[actual] = +b.dataset.k; pintar(actual);
  const im = segs[actual].querySelector('img'), src = `img/${PLATOS[actual].op[elec[actual]][2]}.webp`;
  if (!im.src.endsWith(src)) { im.style.opacity = 0; setTimeout(() => { im.onload = () => (im.style.opacity = 1); im.src = src; }, 200); }
});
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { const old = W; medir(); segs.forEach((s, i) => { const d = R[i] * 2; s.style.width = d + 'px'; s.style.height = d + 'px'; }); colocar(); }, 150); });
armar(); requestAnimationFrame(paso);

/* ---------- los tres Bichos: horario, abierto ahora y mapa ---------- */
const SEDES = [
  { id: 'palermo', nombre: 'Palermo', direccion: 'Olleros 1637', a: '08:30', c: '20:30', ll: [-34.5639312, -58.4373338] },
  { id: 'recoleta', nombre: 'Recoleta', direccion: 'Agüero 2039', a: '08:30', c: '20:30', ll: [-34.588396, -58.4026213] },
  { id: 'artigas', nombre: 'Villa Pueyrredón', direccion: 'Av. Gral. Gervasio Artigas 4720', a: '08:00', c: '21:00', ll: [-34.5832396, -58.4981107] },
];
const minBA = () => { const [h, m] = new Intl.DateTimeFormat('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()).split(':'); return (+h % 24) * 60 + +m; };
const aMin = (s) => { const [h, m] = s.split(':'); return h * 60 + +m; };
const hora = (s) => s.replace(/^0/, '');
const hs = (s) => `Todos los días · ${hora(s.a)} a ${s.c} hs`;
const estado = (s) => { const m = minBA(), ab = m >= aMin(s.a) && m < aMin(s.c); return ab ? `<span class="estado">Abierto · cierra ${s.c} hs</span>` : `<span class="estado cerrado">Cerrado · abre ${m < aMin(s.a) ? 'hoy' : 'mañana'} ${hora(s.a)} hs</span>`; };
const gmaps = (s) => `https://www.google.com/maps/dir/?api=1&destination=${s.ll.join(',')}`;
function pintarLocales() {
  $$('[data-locales]').forEach(ul => { ul.innerHTML = SEDES.map(s => `<li><b>Bicho ${esc(s.nombre)}</b><span>${esc(s.direccion)}</span><span>${esc(hs(s))}</span>${estado(s)}</li>`).join(''); });
  const tabs = $('#localesTabs'), on = tabs.dataset.on || 'palermo';
  tabs.innerHTML = SEDES.map(s => `<div class="local-tab" role="tab" tabindex="0" aria-selected="${s.id === on}" data-sede="${s.id}"><b>Bicho ${esc(s.nombre)}</b><span>${esc(s.direccion)}</span><span class="hs">${esc(hs(s))}</span>${estado(s)}<a class="ir" href="${gmaps(s)}" target="_blank" rel="noopener">Cómo llegar →</a></div>`).join('');
}
pintarLocales(); setInterval(pintarLocales, 60000);
function elegirSede(b) {
  const s = SEDES.find(x => x.id === b.dataset.sede); $('#localesTabs').dataset.on = s.id;
  $$('.local-tab').forEach(x => x.setAttribute('aria-selected', String(x === b)));
  $('#mapa').__kitMapa?.irA({ lat: s.ll[0], lng: s.ll[1], nombre: `Bicho ${s.nombre}`, direccion: s.direccion });
}
$('#localesTabs').addEventListener('click', e => { if (e.target.closest('.ir')) return; const b = e.target.closest('.local-tab'); if (b) elegirSede(b); });
$('#localesTabs').addEventListener('keydown', e => { const b = e.target.closest('.local-tab'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); elegirSede(b); } });

/* ---------- la píldora del panel no tapa el hero ni el WOW en el celu ---------- */
const vistas = new Set();
const ioPill = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vistas.add(e.target) : vistas.delete(e.target)); H.classList.toggle('pill-fuera', celu() && vistas.size > 0); }, { threshold: .15 });
[$('.hero'), esc_].forEach(el => ioPill.observe(el));

/* ---------- kit ---------- */
const MAS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
// el kit se baja después de la intro, así no le roba red a la primera pantalla
await new Promise(r => { if (H.classList.contains('listo')) return r(); const mo = new MutationObserver(() => { if (H.classList.contains('listo')) { mo.disconnect(); r(); } }); mo.observe(H, { attributes: true }); setTimeout(r, 3000); });
const { initKit } = await import('../kit/kit.js?v=1');
const kit = await initKit({
  config: 'cliente.json',
  carta: {
    itemClass: 'item',
    template: (p, c) => {
      const precio = c.money(p.precio);
      return `${p.foto ? `<div class="it-foto"><img src="${esc(c.asset(p.foto))}" alt="" width="360" height="360" loading="lazy"></div>` : '<div class="it-sin" aria-hidden="true"></div>'}
        <div class="it-txt"><h4>${esc(p.nombre)}${(p.etiquetas || []).includes('casa') ? '<span class="it-casa">De la casa</span>' : ''}</h4>${p.descripcion ? `<p>${esc(p.descripcion)}</p>` : ''}</div>
        <div class="it-lado"><span class="it-precio">${precio ?? 'Consultar'}</span>${c.pedible(p) ? `<div data-kit-qty="${esc(p.id)}"></div>` : ''}</div>`;
    },
  },
  carrito: { label: 'Tu bicho' },
  imagenes: { lqip: 'img/lqip.json' },
  badge: true,
});

// precios que dependen de la carta (el dueño los cambia en /admin)
async function precios() {
  const prods = await kit.store.getProductos();
  const br = prods.find(p => p.id === 'bicho-brunch'), pq = prods.find(p => p.id === 'bicho-brasil');
  if (br) $('#brunchPrecio').textContent = `Bicho brunch · ${kit.money(br.precio) ?? 'Consultar'}`;
  if (pq) $('#paquetePrecio').textContent = `${kit.money(pq.precio) ?? 'Consultar'} · 250 g`;
}
precios(); kit.store.onChange(precios);

$('#sumarBrunch').onclick = () => {
  const opc = {}; PLATOS.forEach((p, i) => { if (p.opc) opc[p.opc] = p.op[elec[i]][0]; });
  kit.carrito.agregar('bicho-brunch', 1, { opc });
  if (!reducir) segs.forEach((s, i) => s.animate([{ scale: 1 }, { scale: 1.14 }, { scale: 1 }], { duration: 420, delay: i * 60 }));
  toast('El bicho brunch ya está en tu pedido');
};

// café en paquete
let molienda = 'grano';
$('#molienda').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; molienda = b.dataset.m; $$('#molienda [data-m]').forEach(x => x.setAttribute('aria-checked', String(x === b))); });
$('#sumarPaquete').onclick = () => { kit.carrito.agregar('bicho-brasil', 1, { opc: { molienda } }); toast('Bicho Brasil sumado a tu pedido'); };

// contador del pedido en la barra
const pintarN = (n) => { const b = $('#barraN'); b.hidden = !n; b.textContent = n; };
document.addEventListener('kit:carrito', e => pintarN((e.detail?.lineas || []).reduce((a, l) => a + (l.cant || 0), 0)));
try { pintarN((kit.carrito.lineas?.() || []).reduce((a, l) => a + (l.cant || 0), 0)); } catch (_) {}

/* ---------- la carta: encabezado por sección y hojas de alto fijo ---------- */
const PARA = { cafe: 'Todo se pide para llevar', frio: 'Todo se pide para llevar', especiales: 'Las recetas de la casa', te: 'Infusiones de hebras y bebidas frescas', dulce: 'Horneado en la casa', salado: 'Para el desayuno o el almuerzo', combos: 'Con americano, cortado o latte', paquete: 'Para tu casa' };
const porHoja = () => celu() ? 5 : (innerHeight < 800 ? 4 : 8);
const panelOn = () => $('#cartaKit .kit-carta__panel:not([hidden])');
function hojas(p) { return Math.max(1, Math.ceil($$('.kit-item', p).length / porHoja())); }
function verHoja(p, h) {
  p.dataset.hoja = h; const per = porHoja();
  $$('.kit-item', p).forEach((it, i) => { const on = Math.floor(i / per) === h; it.hidden = !on; if (on) { it.style.animation = 'none'; void it.offsetWidth; it.style.animation = ''; it.style.setProperty('--i', i % per); } });
  const n = hojas(p), c = $('.cat-hoja', p); if (c) c.textContent = n > 1 ? `· hoja ${h + 1} de ${n}` : '';
  pasos();
}
function fijarAlto() {
  // todas las hojas de todas las secciones miden lo mismo: cambiar de sección o de hoja nunca mueve la página
  const el = $('#cartaKit'), panels = $$('.kit-carta__panel', el), on = panelOn();
  panels.forEach(p => { p.style.minHeight = ''; });
  let max = 0;
  panels.forEach(p => { const was = p.hidden; p.hidden = false; const n = hojas(p); for (let h = 0; h < n; h++) { verHoja(p, h); max = Math.max(max, p.offsetHeight); } verHoja(p, 0); p.hidden = was; });
  panels.forEach(p => { p.style.minHeight = max + 'px'; });
  if (on) verHoja(on, +(on.dataset.hoja || 0));
}
document.addEventListener('kit:carta', e => {
  const el = e.detail.el; if (el.id !== 'cartaKit') return;
  $$('.kit-carta__panel', el).forEach(p => {
    const cat = e.detail.categorias.find(c => p.id.endsWith('-p-' + c.id)); if (!cat) return;
    const n = $$('.kit-item', p).length;
    p.insertAdjacentHTML('afterbegin', `<div class="cat-cab"><h3>${esc(cat.nombre)}</h3><span>${n} opciones · ${esc(PARA[cat.id] || '')} <span class="cat-hoja"></span></span></div>`);
  });
  fijarAlto();
});
function pasos() {
  const tabs = $$('#cartaKit .kit-tab'), i = tabs.findIndex(t => t.classList.contains('is-on')), p = panelOn();
  const h = +(p?.dataset.hoja || 0), n = p ? hojas(p) : 1;
  const [ant, sig] = $$('#cartaPasos .paso');
  ant.disabled = i <= 0 && h === 0; sig.disabled = i >= tabs.length - 1 && h >= n - 1;
  $('.paso__txt', ant).textContent = h > 0 ? 'Hoja anterior' : (tabs[i - 1]?.textContent || 'Anterior');
  $('.paso__txt', sig).textContent = h < n - 1 ? 'Más ' + (tabs[i]?.textContent || '').toLowerCase() : (tabs[i + 1]?.textContent || 'Siguiente');
}
$('#cartaKit').addEventListener('click', e => {
  const t = e.target.closest('.kit-tab'); if (!t) return;
  requestAnimationFrame(() => { const p = panelOn(); if (p) verHoja(p, 0); });
  t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
});
$('#cartaPasos').addEventListener('click', e => {
  const b = e.target.closest('.paso'); if (!b || b.disabled) return;
  const d = +b.dataset.paso, p = panelOn(), h = +(p?.dataset.hoja || 0), n = p ? hojas(p) : 1;
  if (p && h + d >= 0 && h + d < n) verHoja(p, h + d);
  else {
    const tabs = $$('#cartaKit .kit-tab'), i = tabs.findIndex(t => t.classList.contains('is-on'));
    tabs[i + d]?.click();
    if (d < 0) requestAnimationFrame(() => { const q = panelOn(); if (q) verHoja(q, hojas(q) - 1); });
  }
  const top = $('#cartaKit').getBoundingClientRect().top;
  if (top < 0) $('#cartaKit').scrollIntoView({ behavior: reducir ? 'auto' : 'smooth', block: 'start' });
});
let rzC, wC = innerWidth; addEventListener('resize', () => { if (innerWidth === wC) return; wC = innerWidth; clearTimeout(rzC); rzC = setTimeout(fijarAlto, 200); });

