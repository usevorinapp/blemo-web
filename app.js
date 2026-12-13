const phone = document.getElementById('phone-preview');
const screens = [...phone.querySelectorAll('[data-preview-screen]')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finalScreen = screens.length - 1;
const timers = [];
let observer;

function show(index, animate) {
  screens.forEach((screen, i) => {
    screen.hidden = i !== index;
    screen.classList.toggle('screen-enter', animate && i === index);
  });
}

function showFinalWithoutMotion() {
  observer?.disconnect();
  timers.forEach(clearTimeout);
  show(finalScreen, false);
}

function playOnce() {
  observer?.disconnect();
  if (reducedMotion.matches) {
    showFinalWithoutMotion();
    return;
  }
  screens.slice(1).forEach((_, i) => {
    const index = i + 1;
    timers.push(setTimeout(() => show(index, true), index * 1500));
  });
}

if (reducedMotion.matches) {
  showFinalWithoutMotion();
} else if ('IntersectionObserver' in window) {
  observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) playOnce();
  }, { threshold: 0.25 });
  observer.observe(phone);
} else {
  playOnce();
}

reducedMotion.addEventListener('change', event => {
  if (event.matches) showFinalWithoutMotion();
});

// Once the block screen is showing, cycle through a few different goals so it's clear Blemo works for any of them.
const blockGoals = [
  ['Day 8 of Study', '“Time for Harry Potter 🧙”', '4:00 PM'],
  ['Day 4 of Gym', '“Gym time. Let’s go 💪”', '7:00 AM'],
  ['Day 12 of Walk', '“Let’s go for a walk with Dad 🌳”', '6:30 PM'],
  ['Day 21 of SAT Prep', '“SAT prep time 📚”', '9:00 PM'],
  ['Day 5 of Piano', '“Learn a little piano today 🎹”', '5:30 PM'],
];
const blockScreen = screens[finalScreen];
const blockText = blockScreen.querySelector('[data-block-text]');
let goalIndex = 0;
let goalTimer;

function nextGoal() {
  if (reducedMotion.matches || blockScreen.hidden || document.hidden) return;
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
    if (entries.some(entry => entry.isIntersecting)) goalTimer = setInterval(nextGoal, 2600);
  }, { threshold: 0.25 }).observe(phone);
} else {
  goalTimer = setInterval(nextGoal, 2600);
}
