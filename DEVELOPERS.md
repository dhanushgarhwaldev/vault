# Vault — developer notes

> Looking for the product tour? See the [README](README.md). This page is for anyone setting up or changing the project.

Book reading journal. Static site (no build) · Firestore · Vercel.

## Setup
1. Firebase console → create project → Firestore Database (production mode).
2. Add a Web app, paste its config into `js/config.js`.
3. Authentication → Sign-in method → enable **Google only** (leave every other provider off).
4. Authentication → Settings → Authorized domains → add your Vercel domain (and each preview domain you sign in on). `localhost` is already allowed.
5. Paste `firestore.rules` into Firestore → Rules → Publish.
6. Push to GitHub → import repo in Vercel (framework: Other, no build command).

Do not add a `Cross-Origin-Opener-Policy: same-origin` header in `vercel.json`; it breaks the Google sign-in popup.

Sign-in is the standard Google pop-up and works the same in every browser. If the visitor closes the pop-up, the button returns to "Continue with Google" immediately.

## Home-screen app
The site installs as a standalone app (no browser bar). iOS: Share -> Add to Home Screen (Safari, or any browser that offers it). Android/Chrome: Install app. After changing the manifest or icons, remove the home-screen icon and add it again; iOS caches them. The installed app keeps its own login, so sign in once inside it.

Run locally with any static server (ES modules need `http://`, not `file://`), e.g. `python3 -m http.server` or `npx serve`.

## Project layout
```
index.html          page shell (markup only)
css/critical.css    curtain + wordmark + embedded font (loaded first)
css/app.css         everything else: themes, glass, 3D book, analytics, recap story
js/curtain.js       WebGL entrance curtain (classic script, runs before everything)
js/main.js          gate: signed out -> login screen, signed in -> loads the app
js/auth.js          Google sign-in pop-up / sign-out (only file besides fb.js a signed-out visitor needs)
js/fb.js            the one Firebase app instance
js/app.js           the app: actions, keyboard, boot (loaded only after sign-in)
js/config.js        Firebase web config  <- paste yours here
js/store.js         Firestore + app state + data layer, scoped to users/{uid}
js/ui.js            theme, tooltip / toast, dialogs, calendar picker, confetti
js/library.js       3D book, cards, adaptive paged grid
js/forms.js         new / edit / delete book, entry form, "book complete" popup
js/views.js         entries list, analytics + heatmap, settings (goal, colour, keys, read-only account)
js/report.js        finished-book recap story
js/utils.js         dom / date helpers, icons
assets/logo.png     favicon
assets/icons/       home-screen icons (iOS apple-touch-icon, Android 192/512 + maskable)
manifest.webmanifest  web app manifest (standalone, app-like on home screen)
docs/images/        screenshots used by README.md
firestore.rules     paste into Firestore -> Rules
vercel.json         security headers + asset caching
```

## Accounts
Google sign-in only. A new user gets an empty library: sign-up writes nothing; their first book or goal creates their first document.
Settings → Account shows the Google profile (photo, name, email, joined) read-only. It comes from the sign-in token, so it costs no Firestore reads and can't be edited or added to.
Signing out reloads the page, so nothing of one user stays in memory for the next on a shared device.

## Data model (every doc stays tiny, every user is separate)
```
users/{uid}                              { goal, seq }                                   ~50 bytes
users/{uid}/books/{id}                   { title, cover, total, g, pages, days, t, s }   ~30-60 KB (cover), capped at 300 KB
users/{uid}/books/{id}/months/{YYYY-MM}  { d: { "<day>": pages } }                       max 31 entries, ~0.5 KB
```
- No document is shared between users and nothing lists all users, so user count never grows any document. Each user's data grows by adding documents, never by enlarging one.
- Entries are split per book per month, so years of reading never approach the 1 MB document limit.
- `firestore.rules` enforce all of this on the server: only a Google-signed-in user can touch `users/{their uid}/**`, field lists are fixed, and size caps (cover, 31 days/month, title length) keep every document far below 1 MB. Everything else is closed.
- Counters (`pages`, `days`) are kept with `increment`, so nothing is ever recounted.

Cost: sign-up = 0 writes. Open app = 1 read per book + 1. Open a book = 1 read per month with entries (cached per session). Saving an entry = 2 writes in 1 batch. Account tab = 0 reads.

Data saved before accounts existed lives at top-level `books/` and `meta/`. The new rules close those paths, so it no longer shows in the app.

## Look
- Entrance curtain: drawn live by a small WebGL shader in `js/curtain.js` (CSS pleats if WebGL is off). No image to download.
- `assets/logo.png` is used only as the favicon. `curtain.jpg` is no longer needed.
- Wordmark: a 5-letter, vertically extended subset of Big Shoulders, embedded in `css/critical.css` (SIL OFL 1.1, see `FONT-LICENSE.txt`).
- The arrow between two values on the recap slides is an inline SVG (`.ar` in `css/app.css`), centred on the digits.

## Performance notes
- Finished-book foil ring: the gradient is rotated with `transform` (compositor) instead of animating a custom property (repaint every frame).
- While a full-screen view is open, the hidden library pauses its endless animations.
- `preconnect` to Firestore / gstatic and `modulepreload` for every local module and Firebase SDK file, so the module graph loads in parallel. The login screen needs only `firebase-app` + `firebase-auth`; Firestore and the app code are imported after sign-in.
- The cover picker frees its temporary object URL once the image is decoded.
