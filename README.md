# The Peekamoon site

One page in French (`index.html`) and English (`en/index.html`), to find out whether parents want the app.
There is nothing to build. It uses no cookies and loads nothing from other sites.

To see it on your computer, run this in this folder:

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

Then open http://localhost:4173.

## Before it goes online

1. Create a form at a service that accepts sign-ups from a web page, such as Formspree. Choose one that suits EU
   privacy rules, and turn on its spam filter.
2. Buy the web address and set up an email address on it.
3. Fill in the five lines of `config.js`. The sign-up form and button stay hidden until
   all five are there.
4. Read "Your data" at the bottom of both pages. Change it if it doesn't match what you will really do.
5. Upload the content of this folder to a static host, such as Cloudflare Pages or Netlify.
6. Sign up with your own email on both pages, and check that both arrive.

The form sends `email`, `would_buy` (`yes`, `maybe`, `no` or nothing) and `language`.

## Go on if

About 50 people sign up, and 5 out of 10 parents you talk to would pay €9.99.

## Regional price estimates

Both pages use €9.99 as the planned price. `pricing.js` estimates local equivalents
from the browser time zone, falling back to the browser locale region for UTC.
Unsupported regions keep the euro price. There is no network lookup.
The ≈ amounts use a snapshot of [ECB reference rates](https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html).
Refresh the rates and date in `pricing.js` before launch or replace estimates with confirmed storefront prices.
