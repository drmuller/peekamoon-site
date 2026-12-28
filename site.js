const config = window.PEEKAMOON ?? {};
const isReady = ['form', 'service', 'contact', 'publisher', 'host'].every((name) => config[name]);
// The sign-up stays hidden until config.js is complete, so nobody fills in a form that sends nothing.
for (const part of document.querySelectorAll('[data-signup]')) part.hidden = !isReady;
for (const place of document.querySelectorAll('[data-fill]')) {
  place.textContent = config[place.dataset.fill] || `[${place.dataset.missing}]`;
}

const moon = document.getElementById('moon');
moon.addEventListener('click', () => {
  const isOpen = moon.getAttribute('aria-pressed') !== 'true';
  moon.setAttribute('aria-pressed', String(isOpen));
});

// The headline names the chosen devices. Only its start is erased and typed: the end is the same for all four.
const punch = document.getElementById('punch');
const sentences = ['iphone-iphone', 'iphone-mac', 'mac-iphone', 'mac-mac'].map((pair) => punch.getAttribute(`data-${pair}`));
let ending = sentences[0];
while (!sentences.every((sentence) => sentence.endsWith(ending))) ending = ending.slice(1);

const typed = document.createElement('span');
const untyped = document.createElement('span');
typed.className = 'typed';
untyped.className = 'untyped';
let start = punch.textContent.slice(0, -ending.length);
let shown = start.length;
let typing = 0;

// The letters still to come are there but invisible, so the ending keeps its place while typing.
function draw() {
  typed.textContent = start.slice(0, shown);
  untyped.textContent = start.slice(shown);
}

function typePunch() {
  const { films, watches } = document.body.dataset;
  const sentence = punch.getAttribute(`data-${films}-${watches}`);
  const next = sentence.slice(0, -ending.length);
  clearTimeout(typing);
  punch.setAttribute('aria-label', sentence);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    start = next;
    shown = next.length;
    return draw();
  }
  let shared = 0;
  while (shared < next.length && next[shared] === start[shared]) shared += 1;
  punch.classList.add('typing');
  const step = () => {
    if (start !== next && shown > shared) shown -= 1;
    else {
      start = next;
      shown = Math.min(shown + 1, next.length);
    }
    draw();
    if (start === next && shown === next.length) {
      typing = setTimeout(() => punch.classList.remove('typing'), 900);
    } else typing = setTimeout(step, start === next ? 55 : 28);
  };
  step();
}

// Keep room for the tallest sentence, so the buttons below don't move when it changes.
function keepRoom() {
  const copy = punch.cloneNode();
  copy.removeAttribute('id');
  copy.style.cssText = `position: absolute; visibility: hidden; min-height: 0; width: ${punch.offsetWidth}px`;
  punch.after(copy);
  const heights = sentences.map((sentence) => {
    copy.textContent = sentence;
    return copy.offsetHeight;
  });
  copy.remove();
  punch.style.minHeight = `${Math.max(...heights)}px`;
}
draw();
punch.replaceChildren(typed, untyped, ending);
keepRoom();
addEventListener('resize', keepRoom);

// Each side can be an iPhone or a Mac: the page's data-films and data-watches decide which drawings show.
const swaps = document.querySelectorAll('.swap button');
for (const swap of swaps) {
  swap.addEventListener('click', () => {
    const { side, device } = swap.dataset;
    if (document.body.dataset[side] === device) return;
    document.body.dataset[side] = device;
    for (const other of swaps) {
      if (other.dataset.side === side) other.setAttribute('aria-pressed', String(other.dataset.device === device));
    }
    typePunch();
  });
}

// Some things wait until they are in view, and move only once.
const movesLess = matchMedia('(prefers-reduced-motion: reduce)');
function whenSeen(element, action, share = 0.5) {
  const watcher = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    watcher.disconnect();
    action(element);
  }, { threshold: share });
  watcher.observe(element);
}
if (!movesLess.matches) {
  document.body.classList.add('waits');
  for (const part of document.querySelectorAll('.home ol, .ticks, .view')) {
    whenSeen(part, () => part.classList.add('seen'), 0.6);
  }
  // A second look: the picture starts again when the mouse comes back, or on a tap.
  for (const view of document.querySelectorAll('.view:is(.dark, .closer, .nights)')) {
    const replay = () => {
      view.classList.remove('seen');
      view.getBoundingClientRect(); // Applies the start before the movement begins again.
      view.classList.add('seen');
    };
    view.addEventListener('click', replay);
  }
}

// Sound bars, as in the app: the newest sound comes in on the right, five times a second, and only while someone can see it.
function soundBars(place, count, isLoud) {
  const bars = Array.from({ length: count }, () => place.appendChild(document.createElement('i')));
  let levels = bars.map((_, at) => ({ level: 0.13 + 0.07 * Math.sin(at / 2.1), loud: false }));
  let tick = 0;
  let timer = 0;
  const show = () => bars.forEach((bar, at) => {
    bar.style.transform = `scaleY(${levels[at].level})`;
    bar.classList.toggle('loud', levels[at].loud);
  });
  const step = () => {
    tick += 1;
    const loud = isLoud(tick);
    const level = loud ? 0.72 + 0.28 * Math.random() : 0.13 + 0.06 * Math.sin(tick / 2.1) + 0.05 * Math.random();
    levels = [...levels.slice(1), { level, loud }];
    show();
  };
  show();
  if (movesLess.matches) return;
  new IntersectionObserver(([entry]) => {
    clearInterval(timer);
    if (entry.isIntersecting) timer = setInterval(step, 200);
  }).observe(place.closest('.duo, .view')); // Safari never sees what is inside a drawing in 3D.
}

// One night: c is calm, s is stirring and a is awake, for ten minutes each.
const hours = document.querySelector('.hours');
[...'sscccccccscccccaascccccccccsccccccccsccacccccccccscccs'].forEach((kind, at) => {
  const bar = hours.appendChild(document.createElement('i'));
  if (kind !== 'c') bar.className = kind === 'a' ? 'awake' : 'stirring';
  bar.style.transitionDelay = `${at * 14}ms`;
});

// The three answers, one after the other, only while someone can see them.
const states = document.querySelector('.states');
let turn = 0;
let turning = 0;
function showState() {
  const at = [0, 1, 2, 1][turn % 4];
  states.style.setProperty('--at', at);
  [...states.children].forEach((state, index) => state.classList.toggle('now', index === at));
}
showState();
if (!movesLess.matches) {
  new IntersectionObserver(([entry]) => {
    clearInterval(turning);
    if (entry.isIntersecting) turning = setInterval(() => { turn += 1; showState(); }, 2_200);
  }).observe(states);
}

const duo = document.getElementById('duo');
const noise = document.getElementById('noise');
const fold = document.getElementById('fold');
const clock = duo.querySelector('.clock');
let isLoud = false;
let quiet = 0;

const showTime = () => { clock.textContent = new Date().toLocaleTimeString(document.documentElement.lang, { hour: '2-digit', minute: '2-digit', hour12: false }); };
showTime();
setInterval(showTime, 5_000);

function setNoise(on) {
  clearTimeout(quiet);
  isLoud = on;
  duo.dataset.noise = String(on);
  noise.textContent = on ? noise.dataset.on : noise.dataset.off;
  // The noise stops by itself after a while, as a baby does on a good night.
  if (on) quiet = setTimeout(() => setNoise(false), 6_000);
}
function setOpen(open) {
  if (!open) setNoise(false);
  duo.dataset.open = String(open);
  fold.textContent = open ? fold.dataset.off : fold.dataset.on;
}
const isOpen = () => duo.dataset.open === 'true';

soundBars(duo.querySelector('.bars'), 30, () => isLoud);
soundBars(document.querySelector('.sound .bars'), 26, (tick) => tick % 45 > 30 && tick % 45 < 41);
document.querySelector('.tries').hidden = false;
let demo = 0; // The first noise comes by itself, unless someone has touched something.
noise.addEventListener('click', () => {
  clearTimeout(demo);
  if (isOpen()) return setNoise(!isLoud);
  setOpen(true);
  demo = setTimeout(() => setNoise(true), 1_900);
});
fold.addEventListener('click', () => {
  clearTimeout(demo);
  setOpen(!isOpen());
});
duo.addEventListener('click', (event) => {
  clearTimeout(demo);
  if (event.target.closest('.alert')) setNoise(false);
  else setOpen(!isOpen());
});
if (!movesLess.matches) {
  setOpen(false);
  whenSeen(duo, () => {
    setOpen(true);
    demo = setTimeout(() => setNoise(true), 4_200);
  });
  // It turns a little towards the mouse.
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const halves = duo.querySelector('.halves');
    duo.addEventListener('pointermove', (event) => {
      const { left, width } = duo.getBoundingClientRect();
      halves.style.setProperty('--turn', `${(((event.clientX - left) / width - 0.5) * -7).toFixed(2)}deg`);
    });
    duo.addEventListener('pointerleave', () => halves.style.removeProperty('--turn'));
  }
}

const form = document.getElementById('form');
const status = document.getElementById('status');
const email = document.getElementById('email');
const button = form.querySelector('button');

function say(message, isProblem) {
  status.textContent = form.dataset[message];
  status.classList.toggle('problem', isProblem);
}

email.addEventListener('input', () => {
  email.removeAttribute('aria-invalid');
  status.textContent = '';
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!email.checkValidity()) {
    email.setAttribute('aria-invalid', 'true');
    say('bad', true);
    email.focus();
    return;
  }
  email.removeAttribute('aria-invalid');
  if (!config.form) return say('draft', true);
  button.disabled = true;
  say('sending', false);
  try {
    const reply = await fetch(config.form, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new FormData(form),
      signal: AbortSignal.timeout(15_000),
    });
    if (!reply.ok) throw new Error(`The form service answered ${reply.status}`);
    form.reset();
    say('done', false);
  } catch (error) {
    console.error(error);
    say('fail', true);
  } finally {
    button.disabled = false;
  }
});
