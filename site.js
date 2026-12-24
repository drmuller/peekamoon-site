const config = window.PEEKAMOON ?? {};
const isReady = ['form', 'service', 'contact', 'publisher', 'host'].every((name) => config[name]);
document.getElementById('draft').hidden = isReady;
for (const place of document.querySelectorAll('[data-fill]')) {
  place.textContent = config[place.dataset.fill] || `[${place.dataset.missing}]`;
}

const moon = document.getElementById('moon');
moon.addEventListener('click', () => {
  const isOpen = moon.getAttribute('aria-pressed') !== 'true';
  moon.setAttribute('aria-pressed', String(isOpen));
});

// The headline names the chosen devices. It is erased back to what both sentences share, then typed.
const punch = document.getElementById('punch');
const typed = document.createElement('span');
const untyped = document.createElement('span');
typed.className = 'typed';
untyped.className = 'untyped';
let sentence = punch.textContent;
let shown = sentence.length;
let typing = 0;

// The letters still to come are there but invisible, so the lines never break differently while typing.
function draw() {
  typed.textContent = sentence.slice(0, shown);
  untyped.textContent = sentence.slice(shown);
}

function typePunch() {
  const { films, watches } = document.body.dataset;
  const next = punch.getAttribute(`data-${films}-${watches}`);
  clearTimeout(typing);
  punch.setAttribute('aria-label', next);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    sentence = next;
    shown = next.length;
    return draw();
  }
  let shared = 0;
  while (shared < next.length && next[shared] === sentence[shared]) shared += 1;
  punch.classList.add('typing');
  const step = () => {
    if (sentence !== next && shown > shared) shown -= 1;
    else {
      sentence = next;
      shown = Math.min(shown + 1, next.length);
    }
    draw();
    if (sentence === next && shown === next.length) {
      typing = setTimeout(() => punch.classList.remove('typing'), 900);
    } else typing = setTimeout(step, sentence === next ? 26 : 10);
  };
  step();
}

// Keep room for the tallest sentence, so the buttons below don't move when it changes.
function keepRoom() {
  const copy = punch.cloneNode();
  copy.removeAttribute('id');
  copy.style.cssText = `position: absolute; visibility: hidden; min-height: 0; width: ${punch.offsetWidth}px`;
  punch.after(copy);
  const heights = ['iphone-iphone', 'iphone-mac', 'mac-iphone', 'mac-mac'].map((pair) => {
    copy.textContent = punch.getAttribute(`data-${pair}`);
    return copy.offsetHeight;
  });
  copy.remove();
  punch.style.minHeight = `${Math.max(...heights)}px`;
}
draw();
punch.replaceChildren(typed, untyped);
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
