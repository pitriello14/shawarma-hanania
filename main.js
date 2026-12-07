// floating pill header
const nav = document.getElementById('nav');
const onScroll = () => nav.classList.toggle('is-pill', scrollY > 40);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// reveals
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal, .g').forEach(el => io.observe(el));

// hero slider: swipeable, auto-advances sideways
const track = document.querySelector('.slider__track');
const slides = [...track.children];
const dotsBox = document.querySelector('.hero .slider__dots');
slides.forEach(() => dotsBox.appendChild(document.createElement('i')));
const dots = [...dotsBox.children];
let idx = 0, paused = false;
const setDot = () => { dots.forEach((d, i) => d.classList.toggle('on', i === idx)); slides.forEach((sl, i) => sl.classList.toggle('is-on', i === idx)); };
track.addEventListener('scroll', () => {
  idx = Math.round(Math.abs(track.scrollLeft) / track.clientWidth); setDot();
}, { passive: true });
track.addEventListener('pointerdown', () => { paused = true; setTimeout(() => paused = false, 8000); });
track.addEventListener('touchstart', () => { paused = true; setTimeout(() => paused = false, 8000); }, { passive: true });
setDot();
setInterval(() => {
  if (paused || document.hidden) return;
  idx = (idx + 1) % slides.length;
  const dir = getComputedStyle(track).direction === 'rtl' ? -1 : 1;
  track.scrollTo({ left: dir * idx * track.clientWidth, behavior: 'smooth' });
}, 5500);

// gentle parallax on gallery photos
const par = [...document.querySelectorAll('.parallax')];
const tick = () => {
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
