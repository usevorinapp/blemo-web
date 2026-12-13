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
