// reveals
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal, .g, .intro').forEach(el => io.observe(el));

// hero slider: swipeable, auto-advances sideways
const track = document.querySelector('.slider__track');
const slides = [...track.children];
const dotsBox = document.querySelector('.hero .slider__dots');
slides.forEach(() => dotsBox.appendChild(document.createElement('i')));
const dots = [...dotsBox.children];
let idx = 0, paused = false, stopped = false;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-motion');
const setDot = () => { dots.forEach((d, i) => d.classList.toggle('on', i === idx)); slides.forEach((sl, i) => sl.classList.toggle('is-on', i === idx)); };
track.addEventListener('scroll', () => {
  idx = Math.round(Math.abs(track.scrollLeft) / track.clientWidth); setDot();
}, { passive: true });
track.addEventListener('pointerdown', () => { paused = true; setTimeout(() => paused = false, 8000); });
track.addEventListener('touchstart', () => { paused = true; setTimeout(() => paused = false, 8000); }, { passive: true });
setDot();
setInterval(() => {
  if (paused || stopped || reduce() || document.hidden) return;
  idx = (idx + 1) % slides.length;
  const dir = getComputedStyle(track).direction === 'rtl' ? -1 : 1;
  track.scrollTo({ left: dir * idx * track.clientWidth, behavior: 'smooth' });
}, 5500);

// gentle parallax on gallery photos
const par = [...document.querySelectorAll('.parallax')];
const tick = () => {
  if (document.documentElement.classList.contains('a11y-motion')) { par.forEach(el => el.style.transform = ''); return requestAnimationFrame(tick); }
  const h = innerHeight;
  par.forEach(el => {
    const r = el.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > h) return;
    const p = (r.top + r.height / 2 - h / 2) / h;
    el.style.transform = `translateY(${p * -5}%)`;
  });
  requestAnimationFrame(tick);
};
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(tick);

const slider = document.getElementById('slider');
const pauseBtn = document.querySelector('.slider__pause');
const setStopped = v => { stopped = v; pauseBtn.setAttribute('aria-pressed', v); pauseBtn.setAttribute('aria-label', v ? 'הפעלת מצגת התמונות' : 'עצירת מצגת התמונות'); };
pauseBtn.addEventListener('click', () => setStopped(!stopped));
if (reduce()) setStopped(true);
slider.addEventListener('mouseenter', () => paused = true);
slider.addEventListener('mouseleave', () => paused = false);
track.addEventListener('focusin', () => paused = true);
track.addEventListener('focusout', () => paused = false);

// accessibility preferences (user comfort tool: toggles classes on <html>, never rewrites content)
(() => {
  const KEY = 'hanania_a11y_v1';
  const D = { text: 100, contrast: 'off', lines: 'normal', links: false, font: false, headings: false, motion: false, cursor: false };
  const CYCLE = { text: [100, 115, 130, 150], contrast: ['off', 'high', 'mono'], lines: ['normal', '16', '20'] };
  const LABEL = { text: v => v + '%', contrast: v => ({ off: 'רגילה', high: 'גבוהה', mono: 'שחור־לבן' })[v], lines: v => ({ normal: 'רגיל', '16': 'מוגדל', '20': 'כפול' })[v] };
  const NAMES = { text: 'גודל טקסט', contrast: 'ניגודיות', lines: 'ריווח שורות', links: 'הדגשת קישורים', headings: 'הדגשת כותרות', font: 'גופן קריא', motion: 'עצירת אנימציות', cursor: 'סמן גדול' };
  let p; try { p = { ...D, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { p = { ...D }; }
  const html = document.documentElement, status = document.getElementById('a11y-status');
  const trigger = document.getElementById('a11y-trigger'), panel = document.getElementById('a11y-panel');
  const apply = () => {
    [...html.classList].filter(c => c.startsWith('a11y-')).forEach(c => html.classList.remove(c));
    if (p.text > 100) html.classList.add('a11y-text-' + p.text);
    if (p.contrast !== 'off') html.classList.add('a11y-contrast-' + p.contrast);
    if (p.lines !== 'normal') html.classList.add('a11y-lines-' + p.lines);
    ['links', 'font', 'headings', 'motion', 'cursor'].forEach(k => p[k] && html.classList.add('a11y-' + k));
    panel.querySelectorAll('[data-pref]').forEach(b => {
      const k = b.dataset.pref;
      if (CYCLE[k]) {
        b.innerHTML = NAMES[k] + '<small>' + LABEL[k](p[k]) + '</small>';
        b.setAttribute('aria-label', NAMES[k] + ': ' + LABEL[k](p[k]));
        b.classList.toggle('is-set', p[k] !== D[k]);
      } else b.setAttribute('aria-pressed', !!p[k]);
    });
    if (p.motion) setStopped(true);
    try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {}
  };
  panel.addEventListener('click', e => {
    const b = e.target.closest('[data-pref]'); if (!b) return;
    const k = b.dataset.pref;
    if (CYCLE[k]) { const c = CYCLE[k]; p[k] = c[(c.indexOf(p[k]) + 1) % c.length]; status.textContent = NAMES[k] + ': ' + LABEL[k](p[k]); }
    else { p[k] = !p[k]; status.textContent = NAMES[k] + (p[k] ? ' הופעל' : ' כובה'); }
    apply();
  });
  panel.querySelector('.a11y-reset').addEventListener('click', () => { p = { ...D }; apply(); setStopped(reduce()); status.textContent = 'ההגדרות אופסו'; });
  const open = v => {
    panel.hidden = !v; trigger.setAttribute('aria-expanded', v);
    if (v) panel.querySelector('[data-pref]').focus(); else trigger.focus();
  };
  trigger.addEventListener('click', () => open(panel.hidden));
  panel.querySelector('.a11y-close').addEventListener('click', () => open(false));
  document.addEventListener('keydown', e => {
    if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.code === 'KeyA') { e.preventDefault(); open(panel.hidden); }
    else if (e.key === 'Escape' && !panel.hidden) open(false);
  });
  apply();
})();
