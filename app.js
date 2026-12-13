// Hero phone: as you scroll, a finger taps a distracting app on the iPhone home screen and it opens into
// Blemo's block screen, which then cycles through a few goals. If nobody scrolls, it plays on its own.
const phone = document.getElementById('phone-preview');
const finger = phone.querySelector('.sb-finger');
const target = phone.querySelector('.sb-target .sb-icon');
const blockScreen = phone.querySelector('[data-block-screen]');
const blockText = blockScreen.querySelector('[data-block-text]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const STAGES = ['home', 'tap', 'open'];
let autoStage = 0;
let autoTimer;

// Put the finger and the block screen's zoom origin on the tapped app.
function placeOnTarget() {
  const box = phone.getBoundingClientRect();
  const icon = target.getBoundingClientRect();
  const x = icon.left + icon.width / 2 - box.left;
  const y = icon.top + icon.height / 2 - box.top;
  finger.style.left = `${x}px`;
  finger.style.top = `${y}px`;
  blockScreen.style.transformOrigin = `${x}px ${y}px`;
}

// 0 at the start, 1 after scrolling about a third of a screen past where the phone first sits.
function scrollProgress() {
  const top = phone.getBoundingClientRect().top + window.scrollY;
  const start = Math.max(0, top - window.innerHeight * 0.7);
  return (window.scrollY - start) / (window.innerHeight * 0.32);
}

function update() {
  if (reducedMotion.matches) { phone.dataset.stage = 'open'; return; }
  const p = scrollProgress();
  const fromScroll = p < 0.45 ? 0 : p < 0.75 ? 1 : 2;
  phone.dataset.stage = STAGES[Math.max(fromScroll, autoStage)];
}

function autoplay() {
  clearTimeout(autoTimer);
  autoTimer = setTimeout(() => {
    if (autoStage < 2) { autoStage += 1; update(); autoplay(); }
  }, autoStage === 0 ? 2600 : 900);
}

placeOnTarget();
update();
window.addEventListener('scroll', () => { clearTimeout(autoTimer); update(); if (autoStage < 2) autoplay(); }, { passive: true });
window.addEventListener('resize', () => { placeOnTarget(); update(); });
reducedMotion.addEventListener('change', update);
if (!reducedMotion.matches) autoplay();

// Once the block screen is showing, cycle through a few different goals so it's clear Blemo works for any of them.
const blockGoals = [
  ['Day 8 of Study', '“Time for Harry Potter 🧙”', '4:00 PM'],
  ['Day 4 of Gym', '“Gym time. Let’s go 💪”', '7:00 AM'],
  ['Day 12 of Walk', '“Let’s go for a walk with Dad 🌳”', '6:30 PM'],
  ['Day 21 of SAT Prep', '“SAT prep time 📚”', '9:00 PM'],
  ['Day 5 of Piano', '“Learn a little piano today 🎹”', '5:30 PM'],
];
let goalIndex = 0;
let goalTimer;

function nextGoal() {
  if (reducedMotion.matches || phone.dataset.stage !== 'open' || document.hidden) return;
  blockText.classList.add('block-swap');
  setTimeout(() => {
    goalIndex = (goalIndex + 1) % blockGoals.length;
    const [title, note, until] = blockGoals[goalIndex];
    blockText.querySelector('[data-block-title]').textContent = title;
    blockText.querySelector('[data-block-note]').textContent = note;
    blockText.querySelector('[data-block-until]').textContent = `Blocked until ${until}`;
    blockText.classList.remove('block-swap');
  }, 350);
}

if ('IntersectionObserver' in window) {
  new IntersectionObserver(entries => {
    clearInterval(goalTimer);
    if (entries.some(entry => entry.isIntersecting)) goalTimer = setInterval(nextGoal, 2800);
  }, { threshold: 0.25 }).observe(phone);
} else {
  goalTimer = setInterval(nextGoal, 2800);
}
