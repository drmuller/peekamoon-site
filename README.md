# The Peekamoon site

The site in French (`/`) and English (`/en/`): the home page, a privacy page and a help page with the contact and the legal
notice. There is nothing to build. It uses no cookies and loads nothing from other sites.

To see it on your computer, run this in this folder:

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

Then open http://localhost:4173.

## Before it goes online

1. Put the site on its address, https://peekamoon.app. If it changes, change it in every `.html` file, `robots.txt` and
   `sitemap.xml`. On Cloudflare, `wrangler.jsonc` says what to serve and `_headers` holds the security policy.
2. Set up an email address on it, and write to it from outside to check that it arrives.
3. Fill in `config.js`. Each part of the site stays hidden until the lines it needs are there. The legal notice shows a
   business address and a phone number to everyone, so choose ones you can make public.
4. Read the privacy page in both languages. Change it whenever the app or the site does something new, and change its date.

The sign-up form is optional. It needs a form service that suits EU privacy rules, with its spam filter on. Add the address
of that service to `connect-src` in `_headers`, or the browser blocks the form. Then sign up on both pages and check that both
arrive. The form sends `email`, `would_buy` (`yes`, `maybe`, `no` or nothing) and `language`.

## What Apple asks for

| In App Store Connect | French | English |
|---|---|---|
| Privacy policy URL (required) | https://peekamoon.app/confidentialite/ | https://peekamoon.app/en/privacy/ |
| Support URL (required) | https://peekamoon.app/aide/ | https://peekamoon.app/en/support/ |
| Marketing URL | https://peekamoon.app/ | https://peekamoon.app/en/ |

- The help page must show a way to reach you, so `contact` must be filled in before the app is sent.
- The app itself must also link to the privacy page.
- Apple doesn't allow drawings of its products in marketing. The drawings here are plain devices: don't add an Apple logo,
  a camera cutout or a real product's shape.

## Being found

- Each page has its own title, description and address for both languages, and the home pages and guides describe themselves
  in `application/ld+json`. Keep that text the same as what the page shows.
- `llms.txt` sums up the site for AI agents. Update it with the home page: price, date, devices.
- After a real change to a page, change its date in `sitemap.xml`.

## On release day

1. Replace "Planned for March 2027" and the sign-up with Apple's own badge, one per page, linked to the App Store page. Use it
   as it is, at least 40 px high. Don't show it before the app is there.
2. Add to the home pages: `<meta name="apple-itunes-app" content="app-id=THE_NUMBER">`.
3. Add "App Store" and the Apple logo to the line about trademarks.
4. Replace "planned price" with the real one, and check `pricing.js`. Update the guides and `llms.txt` too.
5. Add the price (`offers`) and the App Store address (`installUrl`) to the `SoftwareApplication` part of the home pages.

## Go on if

About 50 people sign up, and 5 out of 10 parents you talk to would pay €9.99.

## Regional price estimates

Both pages use €9.99 as the planned price. `pricing.js` estimates local equivalents
from the browser time zone, falling back to the browser locale region for UTC.
Unsupported regions keep the euro price. There is no network lookup.
The ≈ amounts use a snapshot of [ECB reference rates](https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html).
Refresh the rates and date in `pricing.js` before launch or replace estimates with confirmed storefront prices.
