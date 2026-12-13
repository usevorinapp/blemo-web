// Hero phone walkthrough, like an App Store preview:
// Home → Your goals → tap "Create a goal" → type a name and a note → scroll to the days and times →
// Create goal → a few block screens with different goals' notes → back Home, and again.
// It runs while the phone is on screen. With reduced motion it simply shows the block screen.
const phone = document.getElementById('phone-preview');
const tap = phone.querySelector('[data-tap]');
const $ = selector => phone.querySelector(selector);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const blockText = $('[data-block-text]');

const NEW_GOAL = { name: 'Gym', note: 'Gym time. Let’s go 💪', days: [1, 3, 5], start: '7:00 AM', end: '8:00 AM' };
const BLOCKS = [
  ['Day 4 of Gym', '“Gym time. Let’s go 💪”', '8:00 AM'],
  ['Day 8 of Study', '“Time for Harry Potter 🧙”', '4:00 PM'],
  ['Day 12 of Walk', '“Let’s go for a walk with Dad 🌳”', '6:30 PM'],
  ['Day 21 of SAT Prep', '“SAT prep time 📚”', '9:00 PM'],
];
let timers = [];
let running = false;

const later = (ms, fn) => timers.push(setTimeout(fn, ms));
const stage = name => { phone.dataset.stage = name; };

function tapAt(x, y) {
  tap.style.left = `${x}%`;
  tap.style.top = `${y}%`;
  tap.classList.remove('on');
  void tap.offsetWidth; // restart the ring
  tap.classList.add('on');
  later(650, () => tap.classList.remove('on'));
}

function type(el, text, from, perChar) {
  const chars = Array.from(text);
  later(from, () => el.classList.add('typing'));
  chars.forEach((_, i) => later(from + (i + 1) * perChar, () => { el.textContent = chars.slice(0, i + 1).join(''); }));
  later(from + chars.length * perChar + 500, () => el.classList.remove('typing'));
  return from + chars.length * perChar;
}

function showBlock([title, note, until]) {
  blockText.classList.add('block-swap');
  later(300, () => {
    $('[data-block-title]').textContent = title;
    $('[data-block-note]').textContent = note;
    $('[data-block-until]').textContent = `Blocked until ${until}`;
    blockText.classList.remove('block-swap');
  });
}

function resetCreate() {
  $('[data-ng-name]').textContent = '';
  $('[data-ng-note]').textContent = '';
  $('[data-ng-scroll]').style.transform = '';
  $('[data-ng-daily]').classList.add('on');
  $('[data-ng-weekly]').classList.remove('on');
  $('[data-ng-days]').classList.remove('open');
  phone.querySelectorAll('[data-ng-days] span').forEach(day => day.classList.remove('on'));
  $('[data-ng-start]').textContent = '12:00 PM';
  $('[data-ng-end]').textContent = '1:00 PM';
  phone.querySelectorAll('.ng-pill').forEach(pill => pill.classList.remove('on'));
  const save = $('[data-ng-save]');
  save.textContent = 'Create goal';
  save.classList.remove('done', 'pressed');
}

function play() {
  stop();
  running = true;
  resetCreate();
  stage('home');
  later(2200, () => stage('goals'));
  later(3500, () => tapAt(50, 25.6));                      // "Create a goal"
  later(3900, () => stage('create'));
  let t = type($('[data-ng-name]'), NEW_GOAL.name, 4600, 160);
  t = type($('[data-ng-note]'), NEW_GOAL.note, t + 500, 70);
  // Scroll down to the days and times.
  later(t + 700, () => { $('[data-ng-scroll]').style.transform = 'translateY(calc(var(--u) * -150))'; });
  later(t + 1500, () => { tapAt(81, 18); $('[data-ng-weekly]').classList.add('on'); $('[data-ng-daily]').classList.remove('on'); $('[data-ng-days]').classList.add('open'); });
  NEW_GOAL.days.forEach((day, i) => later(t + 2100 + i * 380, () => phone.querySelectorAll('[data-ng-days] span')[day].classList.add('on')));
  later(t + 3400, () => { const pill = $('[data-ng-start]'); pill.textContent = NEW_GOAL.start; pill.classList.add('on'); });
  later(t + 3800, () => { const pill = $('[data-ng-end]'); pill.textContent = NEW_GOAL.end; pill.classList.add('on'); });
  later(t + 4500, () => { tapAt(50, 53); $('[data-ng-save]').classList.add('pressed'); });
  later(t + 4700, () => { const save = $('[data-ng-save]'); save.classList.remove('pressed'); save.classList.add('done'); save.textContent = 'Saved ✓'; });
  // Then, when you open a distracting app during a goal:
  let b = t + 5500;
  later(b, () => { showBlock(BLOCKS[0]); stage('block'); });
  BLOCKS.slice(1).forEach((block, i) => later(b + 2700 * (i + 1), () => showBlock(block)));
  later(b + 2700 * BLOCKS.length, () => stage('home'));
  later(b + 2700 * BLOCKS.length + 600, play);
}

function stop() {
  timers.forEach(clearTimeout);
  timers = [];
  running = false;
}

function showStill() {
  stop();
  showBlock(BLOCKS[1]);
  stage('block');
}

if (reducedMotion.matches) {
  showStill();
} else if ('IntersectionObserver' in window) {
  new IntersectionObserver(entries => {
    const visible = entries.some(entry => entry.isIntersecting);
    if (visible && !running && !reducedMotion.matches) play();
    else if (!visible && running) { stop(); stage('home'); }
  }, { threshold: 0.3 }).observe(phone);
} else {
  play();
}
reducedMotion.addEventListener('change', event => { if (event.matches) showStill(); else play(); });
