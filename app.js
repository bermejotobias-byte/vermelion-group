(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, toca = matchMedia('(hover: none)').matches;
const dos = n => String(n).padStart(2, '0');

/* ---------- Piezas 3D: giran apenas con el mouse (o con el scroll en el celular) ---------- */
function pieza(canvas, pre, N, base) {
  const x = canvas.getContext('2d'), f = []; let pos = base, meta = base, ult = -1, ve = false, anda = false;
  const cargar = () => { if (f.length || quieto) return; for (let i = 0; i < N; i++) { const g = new Image(); g.decoding = 'async'; g.src = `piezas/${pre}-${dos(i)}.webp`; f.push(g); } };
  const paso = () => {
    pos += (meta - pos) * .07; const i = Math.round(pos);
    if (i !== ult && f[i]?.complete && f[i].naturalWidth) { x.clearRect(0, 0, canvas.width, canvas.height); x.drawImage(f[i], 0, 0, canvas.width, canvas.height); if (ult < 0) canvas.previousElementSibling.style.visibility = 'hidden'; ult = i; }
    if (ve && Math.abs(meta - pos) > .02) requestAnimationFrame(paso); else anda = false;
  };
  new IntersectionObserver(e => { ve = e[0].isIntersecting; if (ve) cargar(); }, { rootMargin: '30%' }).observe(canvas);
  return v => { if (quieto || !ve) return; meta = Math.max(0, Math.min(N - 1, v * (N - 1))); if (!anda) { anda = true; requestAnimationFrame(paso); } };
}
const gv = pieza($('#vc'), 'v', 21, 8), gt = pieza($('#tc'), 't', 25, 12);
if (!toca) addEventListener('pointermove', e => { const u = e.clientX / innerWidth; gv(1 - u); gt(u); }, { passive: true });

/* ---------- Avance 01 a 03 y giro por scroll en el celular ---------- */
const barra = $('.marcha b'), con = $('#contacto'); let pide = false;
const alMover = () => {
  pide = false; const tope = document.documentElement.scrollHeight - innerHeight, p = tope > 0 ? scrollY / tope : 0;
  barra.style.transform = `scaleX(${.333 + .667 * p})`;
  if (toca) { gv(.38 + scrollY / innerHeight * .6); const r = con.getBoundingClientRect(); gt(1 - (r.top + r.height / 2) / innerHeight); }
};
addEventListener('scroll', () => { if (!pide) { pide = true; requestAnimationFrame(alMover); } }, { passive: true }); alMover();

/* ---------- Trabajos: al pasar por arriba se enciende y se reproduce ---------- */
$$('.panel').forEach(o => {
  const N = +o.dataset.p, c = $('canvas', o), x = c.getContext('2d'), av = $('.avance', o); let f = null, viva = false, t = 0, ult = 0, pedido = 0;
  const cargar = () => { if (f) return; f = []; for (let i = 0; i < N; i++) { const g = new Image(); g.decoding = 'async'; g.src = `pantalla/${o.dataset.k}-p-${dos(i)}.webp`; f.push(g); } };
  const paso = now => {
    if (!viva) return; const dt = Math.min(.05, (now - ult) / 1000 || 0); ult = now;
    const i = Math.floor(t * (N - 1)); if (f[i].complete && f[i].naturalWidth) { x.drawImage(f[i], 0, 0, c.width, c.height); av.style.transform = `scaleX(${t})`; t += dt / 9; if (t >= 1) t = 0; }
    pedido = requestAnimationFrame(paso);
  };
  const prende = () => { if (viva) return; cargar(); viva = true; ult = 0; x.drawImage(f[0].complete && f[0].naturalWidth ? f[0] : $('img', o), 0, 0, c.width, c.height); o.classList.add('viva'); if (!quieto) pedido = requestAnimationFrame(paso); };
  const apaga = () => { viva = false; cancelAnimationFrame(pedido); o.classList.remove('viva'); t = 0; av.style.transform = ''; };
  if (toca) new IntersectionObserver(e => e[0].intersectionRatio > .85 ? prende() : apaga(), { threshold: [0, .85, 1], rootMargin: '-10% 0px -10% 0px' }).observe($('.vidrio', o));
  else { o.addEventListener('pointerenter', prende); o.addEventListener('pointerleave', apaga); }
  o.addEventListener('focus', () => { if (o.matches(':focus-visible')) prende(); }); o.addEventListener('blur', apaga);
});
let tmr; $$('[data-demo]').forEach(b => b.addEventListener('click', () => { const a = $('.aviso'); a.hidden = false; clearTimeout(tmr); tmr = setTimeout(() => a.hidden = true, 3200); }));
})();
