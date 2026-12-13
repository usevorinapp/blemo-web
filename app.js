// Hero phone walkthrough, like an App Store preview. For each of four goals:
// Your goals → tap "Create a goal" → type its name and note → scroll to the days and times → Create goal →
// later, scrolling a video app → the clock reaches the goal time → Blemo's block screen pops up with that note.
// After the first goal, Return to Blemo opens that goal's trail; after the second, the Progress page.
// It runs while the phone is on screen. With reduced motion it simply shows one block screen.
const phone = document.getElementById('phone-preview');
const tap = phone.querySelector('[data-tap]');
const $ = selector => phone.querySelector(selector);
const $$ = selector => [...phone.querySelectorAll(selector)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const blockText = $('[data-block-text]');

const GOALS = [
  { name: 'Gym', day: 8, note: 'Gym time. Let’s go 💪', days: [1, 3, 5], start: '7:00 AM', end: '8:00 AM', before: '6:59' , now: '7:00' },
  { name: 'Piano', day: 4, note: 'Learn a little piano today 🎹', days: null, start: '5:30 PM', end: '6:00 PM', before: '5:29', now: '5:30' },
  { name: 'Walk the dog', day: 12, note: 'Take Max for a walk 🐕', days: null, start: '6:30 PM', end: '7:00 PM', before: '6:29', now: '6:30' },
  { name: 'SAT Prep', day: 21, note: 'SAT prep time 📚', days: [0, 1, 2, 3, 4], start: '9:00 PM', end: '10:00 PM', before: '8:59', now: '9:00' },
];
let timers = [];
let running = false;

const later = (ms, fn) => timers.push(setTimeout(fn, ms));
const stage = name => { phone.dataset.stage = name; };

function tapAt(x, y) {
  tap.classList.remove('on', 'swipe');
  tap.style.left = `${x}%`;
  tap.style.top = `${y}%`;
  void tap.offsetWidth; // restart the animation
  tap.classList.add('on');
  later(600, () => tap.classList.remove('on'));
}

function swipe() {
  tap.classList.remove('on', 'swipe');
  tap.style.left = '55%';
  void tap.offsetWidth;
  tap.classList.add('swipe');
  later(600, () => tap.classList.remove('swipe'));
}

function type(el, text, from, perChar) {
  const chars = Array.from(text);
  later(from, () => el.classList.add('typing'));
  chars.forEach((_, i) => later(from + (i + 1) * perChar, () => { el.textContent = chars.slice(0, i + 1).join(''); }));
  later(from + chars.length * perChar + 400, () => el.classList.remove('typing'));
  return from + chars.length * perChar;
}

function resetCreate() {
  $('[data-ng-name]').textContent = '';
  $('[data-ng-note]').textContent = '';
  $('[data-ng-scroll]').style.transform = '';
  $('[data-ng-daily]').classList.add('on');
  $('[data-ng-weekly]').classList.remove('on');
  $('[data-ng-days]').classList.remove('open');
  $$('[data-ng-days] span').forEach(day => day.classList.remove('on'));
  $('[data-ng-start]').textContent = '12:00 PM';
  $('[data-ng-end]').textContent = '1:00 PM';
  $$('.ng-pill').forEach(pill => pill.classList.remove('on'));
  const save = $('[data-ng-save]');
  save.textContent = 'Create goal';
  save.classList.remove('done', 'pressed');
}

function setBlock(goal) {
  $('[data-block-title]').textContent = `Day ${goal.day} of ${goal.name}`;
  $('[data-block-note]').textContent = `“${goal.note}”`;
  $('[data-block-until]').textContent = `Blocked until ${goal.end}`;
}

// One goal from creation to its block screen. Returns how long it takes.
function playGoal(goal, at, feedIndex, after) {
  later(at, () => { resetCreate(); stage('goals'); });
  later(at + 900, () => tapAt(50, 25.6));                  // "Create a goal"
  later(at + 1200, () => stage('create'));
  let t = type($('[data-ng-name]'), goal.name, at + 1800, 110);
  t = type($('[data-ng-note]'), goal.note, t + 350, 45);
  later(t + 500, () => { $('[data-ng-scroll]').style.transform = 'translateY(calc(var(--u) * -150))'; });
  t += 1200;
  if (goal.days) {
    later(t, () => { tapAt(81, 18); $('[data-ng-weekly]').classList.add('on'); $('[data-ng-daily]').classList.remove('on'); $('[data-ng-days]').classList.add('open'); });
    goal.days.forEach((day, i) => later(t + 500 + i * 220, () => $$('[data-ng-days] span')[day].classList.add('on')));
    t += 600 + goal.days.length * 220;
  }
  later(t + 300, () => { const pill = $('[data-ng-start]'); pill.textContent = goal.start; pill.classList.add('on'); });
  later(t + 650, () => { const pill = $('[data-ng-end]'); pill.textContent = goal.end; pill.classList.add('on'); });
  const saveAt = t + 1200;
  // Create goal sits a little higher when the weekday row is closed.
  later(saveAt, () => { tapAt(50, goal.days ? 53 : 48.5); $('[data-ng-save]').classList.add('pressed'); });
  later(saveAt + 200, () => { const save = $('[data-ng-save]'); save.classList.remove('pressed'); save.classList.add('done'); save.textContent = 'Saved ✓'; });
  // Later that day: scrolling a video app, a minute before the goal.
  const feedAt = saveAt + 1000;
  const track = $('[data-feed-track]');
  const time = $('[data-feed-time]');
  later(feedAt, () => {
    time.textContent = goal.before; time.classList.remove('flip');
    track.style.transition = 'none'; track.style.transform = `translateY(-${feedIndex}00%)`;
    void track.offsetWidth; track.style.transition = '';
    stage('feed');
  });
  [700, 1500, 2300].forEach((ms, i) => later(feedAt + ms, () => { swipe(); track.style.transform = `translateY(-${(feedIndex + i + 1) % 5}00%)`; }));
  later(feedAt + 2900, () => { time.textContent = goal.now; time.classList.add('flip'); });
  later(feedAt + 3300, () => { setBlock(goal); stage('block'); });
  if (!after) return feedAt + 3300 + 2800 - at;
  // Return to Blemo, then the goal's trail (each day done is a step toward the next flag)
  // or the Progress page (protected hours, the week's bars, every goal's streak).
  later(feedAt + 5300, () => tapAt(50, 88));
  later(feedAt + 5600, () => { stage(after); if (after === 'progress') countHours(); });
  return feedAt + 5600 + (after === 'progress' ? 4400 : 3600) - at;
}

// Count the Progress page's protected time up to 60h 12m.
function countHours() {
  const el = $('[data-pg-hours]');
  const total = 60 * 60 + 12;
  for (let i = 0; i <= 24; i += 1) later(200 + i * 45, () => { const m = Math.round(total * (1 - (1 - i / 24) ** 3)); el.textContent = `${Math.floor(m / 60)}h ${m % 60}m`; });
}

function play() {
  stop();
  running = true;
  stage('home');
  let at = 1800;
  GOALS.forEach((goal, i) => { at += playGoal(goal, at, i % 2, ['trail', 'progress'][i]); });
  later(at, () => stage('home'));
  later(at + 1800, play);
}

function stop() {
  timers.forEach(clearTimeout);
  timers = [];
  running = false;
}

function showStill() {
  stop();
  setBlock(GOALS[0]);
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
