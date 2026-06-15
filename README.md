# Himalaya — Riga · website

A modern, static marketing site for Himalaya, a Himalayan / Nepali / North-Indian
restaurant in central Riga. Built to replace the dated himalayakitchen.info and,
above all, to take table reservations directly through the site instead of a
plain email form.

No build step, no dependencies. Open `index.html` or serve the folder.

## Run locally

```bash
# any static server works, e.g.
python -m http.server 8123
# then open http://127.0.0.1:8123
```

## Structure

```
index.html              Home (one long-scroll page)
menu.html               Full menu (all dishes + drinks, by category)
assets/css/styles.css   Design system + all styles (home + menu)
assets/js/main.js       Nav, scroll reveals, hours, booking, scroll-spy, sticky offsets
assets/img/             Photography + favicon
PRODUCT.md / DESIGN.md  Brand + design context (impeccable.style method)
```

## Deploy

Drag the folder onto Netlify/Vercel, or push to any static host. Nothing to build.

---

## ⚠️ Before launch: confirm these real-world details

The site uses real details where known and clearly-marked stand-ins elsewhere.
Search/replace the following:

| Item | Currently shows | Action |
|---|---|---|
| **Address** | `Blaumaņa iela 14, Rīga` | Real address from their site, but it's the Centrs branch. Confirm the exact Old Town flagship address and swap it (search `Blaumaņa iela 14`). |
| **Reservations email** | `reservations@himalaya.lv` | Placeholder branded address (the upsell: replace `himalayakitchen76@gmail.com`). Set up the real mailbox and replace. |
| **Phone** | `+371 20 372 938` | From Google Maps / their site. Verify. |
| **Opening hours** | Mon–Fri 11:00–21:30, Sat–Sun 13:00–21:30 | From their site (their site had a typo). Confirm exact hours. Edit in `index.html` (the table) **and** `assets/js/main.js` (the `HOURS` map that drives the "Open now" badge). |
| **Social links** | Instagram/Facebook point to homepages | Replace with the real profile URLs. |
| **Menu** | Full menu in `menu.html`, transcribed from their official PDF | Add a downloadable PDF link if you want one. |
| **Prices / dishes** | Transcribed verbatim from their menu PDF | Re-check prices before launch; they change. |
| **Photography** | Licensed Unsplash stock | Swap for the restaurant's own photography when available (same filenames in `assets/img/` = drop-in). |

The "Open now / Opens HH:MM" badge is computed from the **visitor's local time**,
not Riga time. Fine for a demo; for production, anchor it to `Europe/Riga`.

---

## Wiring up the booking form (it's front-end only right now)

The form validates and shows a success summary, but **does not send anything yet**.
To make it live, open `assets/js/main.js`, find the `form.addEventListener("submit", …)`
handler, and look for this marked spot:

```js
/* --- Front-end only: no network request is made. ---
   To go live, POST `new FormData(form)` to your booking endpoint here,
   then show the success panel on a 2xx response. */
```

Easiest options, no backend required:

- **Web3Forms / Formspree / Getform** — paste your endpoint and POST `FormData`.
  These email the reservation to `reservations@himalaya.lv` instantly. This is the
  fastest way to retire the old Gmail form.
- **A real booking provider** (OpenTable, Tablein, Resmio, SevenRooms) — swap the
  whole card for their embed, or POST to their API.

Example (Web3Forms-style):

```js
const res = await fetch("https://api.web3forms.com/submit", {
  method: "POST",
  body: new FormData(form),   // add a hidden access_key field in the markup
});
if (res.ok) { /* show success panel (existing code) */ }
else { /* show an inline error */ }
```

The form fields already carry sensible `name` attributes (`party`, `date`, `time`,
`name`, `email`, `phone`, `occasion`, `notes`), so `FormData` is ready to send.
