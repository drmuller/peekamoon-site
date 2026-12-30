// Puts the details of config.js in the page. A part that needs a missing detail stays hidden.
const config = window.PEEKAMOON ?? {};
for (const part of document.querySelectorAll('[data-needs]')) {
  part.hidden = !part.dataset.needs.split(' ').every((name) => config[name]);
}
for (const place of document.querySelectorAll('[data-fill]')) place.textContent = config[place.dataset.fill] ?? '';
for (const link of document.querySelectorAll('[data-mail]')) link.href = `mailto:${config.contact}`;
