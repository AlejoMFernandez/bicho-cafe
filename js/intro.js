(() => {
const $ = (s, r = document) => r.querySelector(s);
const H = document.documentElement;
const celu = () => innerWidth < 768;
/* ---------- intro: el bicho entra caminando, deja huellas y se sube a la h ---------- */
const intro = $('.intro');
function terminar() { H.classList.add('listo'); setTimeout(() => { H.classList.remove('con-intro'); intro?.remove(); }, 1600); }
function introA() {
  const lh = $('#lh'), pos = $('#posado');
  const r = pos.getBoundingClientRect(), w = r.width, y = r.top, xFin = r.left;
  const lr = lh.getBoundingClientRect(); const base = lr.bottom - lr.height * .02;
  const walker = document.createElement('div'); walker.className = 'camina';
  walker.style.cssText = `position:absolute;left:0;top:0;width:${w}px;transform:translate(${-w}px,${base - w * .78}px)`;
  walker.innerHTML = '<svg class="bichito" viewBox="0 0 140 110"><use href="#bichito"/></svg>';
  const huellas = document.createElement('div'); huellas.className = 'huellas'; huellas.style.top = (base + 4) + 'px'; huellas.style.clipPath = 'inset(0 100% 0 0)';
  intro.append(huellas, walker);
  const T = celu() ? 900 : 1150, t0 = performance.now();
  (function paso(t) {
    const k = Math.min(1, (t - t0) / T), e = 1 - Math.pow(1 - k, 2.2);
    const x = -w + (xFin + w) * e;
    walker.style.transform = `translate(${x}px,${base - w * .78}px)`;
    huellas.style.clipPath = `inset(0 ${Math.max(0, innerWidth - x)}px 0 0)`;
    if (k < 1) return requestAnimationFrame(paso);
    walker.classList.remove('camina');
    walker.animate([{ transform: `translate(${xFin}px,${base - w * .78}px)` }, { transform: `translate(${xFin}px,${y}px)` }], { duration: 380, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'forwards' });
    terminar();
    huellas.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: 500, fill: 'forwards' });
    setTimeout(() => walker.remove(), 420);
  })(t0);
}
function arrancar() { if (!H.classList.contains('con-intro')) { H.classList.add('listo'); return; } scrollTo(0, 0); introA(); }
Promise.race([
  Promise.all([document.fonts.ready, new Promise(r => { const i = $('.punto img'); i.complete ? r() : (i.onload = i.onerror = r); })]),
  new Promise(r => setTimeout(r, 900)),
]).then(arrancar);

/* ---------- el bicho del hero saluda ---------- */
const pos = $('#posado');
const saluda = () => { pos.classList.remove('salta'); void pos.offsetWidth; pos.classList.add('salta', 'dice'); clearTimeout(pos.t); pos.t = setTimeout(() => pos.classList.remove('dice'), 2200); };
pos.addEventListener('click', saluda);
pos.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); saluda(); } });
if (matchMedia('(hover:hover)').matches) { pos.addEventListener('pointerenter', saluda); setTimeout(saluda, 2700); }

})();
