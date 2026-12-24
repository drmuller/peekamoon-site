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
