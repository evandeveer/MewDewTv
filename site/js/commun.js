document.querySelectorAll('[data-mots]').forEach((t) => {
  const mots = t.textContent.split(' ');
  t.replaceChildren(...mots.flatMap((m, i) => {
    const s = document.createElement('span');
    s.className = 'mot'; s.style.setProperty('--i', i); s.textContent = m;
    return i ? [' ', s] : [s];
  }));
});
const vu = new IntersectionObserver((entrees) => {
  for (const e of entrees) if (e.isIntersecting) { e.target.classList.add('is-vu'); vu.unobserve(e.target); }
}, { threshold: .15 });
document.querySelectorAll('.flotte, .revele').forEach((el) => vu.observe(el));

const nav = document.querySelector('.nav');
const majNav = () => nav.classList.toggle('is-defile', scrollY > 40);
addEventListener('scroll', majNav, { passive: true });
majNav();

document.querySelectorAll('.puce').forEach((p, _, toutes) => p.addEventListener('click', () => toutes.forEach((x) => x.setAttribute('aria-pressed', x === p))));
document.querySelectorAll('.chaine .btn-icone, .hero .btn--verre').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));
if (matchMedia('(hover: hover)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const suivre = (el, agir, fin) => {
    let image = 0;
    el.addEventListener('pointermove', (e) => {
      if (image) return;
      image = requestAnimationFrame(() => { image = 0; const r = el.getBoundingClientRect(); agir(e.clientX - r.left, e.clientY - r.top, r); });
    });
    if (fin) el.addEventListener('pointerleave', () => { cancelAnimationFrame(image); image = 0; fin(); });
  };
  document.querySelectorAll('.carte__media').forEach((m) => suivre(m, (x, y) => { m.style.setProperty('--mx', x + 'px'); m.style.setProperty('--my', y + 'px'); }));
  document.querySelectorAll('[data-aimant]').forEach((b) => suivre(b, (x, y, r) => { b.style.translate = `${(x - r.width / 2) * .12}px ${(y - r.height / 2) * .2}px`; }, () => { b.style.translate = ''; }));
}
