// Hero phone walkthrough, like an App Store preview. For each of four goals:
// Your goals → tap "Create a goal" → type its name and note → scroll to the days and times → Create goal →
// later, scrolling a video app → the clock reaches the goal time → Blemo's block screen pops up with that note.
// Then Return to Blemo: the first goal's trail, and after every goal the Progress page.
// It runs while the phone is on screen. With reduced motion it simply shows one block screen.
const phone = document.getElementById('phone-preview');
const tap = phone.querySelector('[data-tap]');
const $ = selector => phone.querySelector(selector);
const $$ = selector => [...phone.querySelectorAll(selector)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const blockText = $('[data-block-text]');

const GOALS = [
  { name: 'Gym', day: 8, color: '#2E9C4A', hours: '18h 25m', note: 'Gym time. Let’s go 💪', days: [1, 3, 5], start: '7:00 AM', end: '8:00 AM', before: '6:59' , now: '7:00' },
  { name: 'Piano', day: 4, color: '#E08A2E', hours: '31h 50m', note: 'Learn a little piano today 🎹', days: null, start: '5:30 PM', end: '6:00 PM', before: '5:29', now: '5:30' },
  { name: 'Walk the dog', day: 12, color: '#3B82C4', hours: '47h 5m', note: 'Take Max for a walk 🐕', days: null, start: '6:30 PM', end: '7:00 PM', before: '6:29', now: '6:30' },
  { name: 'SAT Prep', day: 21, color: '#8E5BD6', hours: '60h 12m', note: 'SAT prep time 📚', days: [0, 1, 2, 3, 4], start: '9:00 PM', end: '10:00 PM', before: '8:59', now: '9:00' },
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
function playGoal(goal, at, feedIndex, withTrail, index) {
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
  // Return to Blemo. After the first goal its trail shows (each day done is a step toward the next flag),
  // then after every goal the Progress page: protected hours, the week's bars and the goals' streaks.
  later(feedAt + 5300, () => tapAt(50, 88));
  let next = feedAt + 5600;
  if (withTrail) {
    later(next, () => stage('trail'));
    later(next + 3200, () => tapAt(8, 7));                 // back
    next += 3500;
  }
  later(next, () => { fillProgress(index); stage('progress'); });
  return next + 4200 - at;
}

// The Progress page as of this goal: hours count up, and this goal and the one before it are listed.
function fillProgress(index) {
  const goal = GOALS[index];
  const list = $('[data-pg-goals]');
  list.querySelectorAll('.pg-goal').forEach(row => row.remove());
  GOALS.slice(Math.max(0, index - 1), index + 1).reverse().forEach(item => {
    const done = Math.min(item.day, 7);
    const row = document.createElement('div');
    row.className = 'pg-goal';
    row.style.cssText = `--f:${done / 7};--c:${item.color}`;
    row.innerHTML = `<svg viewBox="0 0 72 72" class="pg-ring"><circle cx="36" cy="36" r="29"/><circle cx="36" cy="36" r="29" class="fill"/><text x="36" y="42">${done}/7</text></svg>`
      + `<div><b></b><span>🔥 ${item.day} day streak</span><div class="pg-segs">${Array.from({ length: 7 }, (_, k) => `<i class="${k < done ? 'on' : ''}" style="--d:${k * 60}ms"></i>`).join('')}</div></div>`;
    row.querySelector('b').textContent = item.name;
    list.append(row);
  });
  const [h, m] = goal.hours.match(/\d+/g).map(Number);
  const total = h * 60 + m;
  const el = $('[data-pg-hours]');
  el.textContent = '0h 0m';
  for (let i = 0; i <= 24; i += 1) later(200 + i * 45, () => { const v = Math.round(total * (1 - (1 - i / 24) ** 3)); el.textContent = `${Math.floor(v / 60)}h ${v % 60}m`; });
}

function play() {
  stop();
  running = true;
  stage('home');
  let at = 1800;
  GOALS.forEach((goal, i) => { at += playGoal(goal, at, i % 2, i === 0, i); });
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
