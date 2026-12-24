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

// Each side can be an iPhone or a Mac: the page's data-films and data-watches decide which drawings show.
const swaps = document.querySelectorAll('.swap button');
for (const swap of swaps) {
  swap.addEventListener('click', () => {
    const { side, device } = swap.dataset;
    document.body.dataset[side] = device;
    for (const other of swaps) {
      if (other.dataset.side === side) other.setAttribute('aria-pressed', String(other.dataset.device === device));
    }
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
