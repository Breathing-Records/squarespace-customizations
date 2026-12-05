# How it works (status, December 2026)

A reference for anyone working on the site's custom code: what is built and how
each part works.

## Delivery

- All custom code lives in this repo. Squarespace's Header, Footer and Custom CSS
  boxes hold only small loader snippets (`injection/`), each with a "do not edit
  here" banner, so changes are never made in the wrong place.
- Netlify serves the repo as a static CDN (`breathing-records.netlify.app`). Every
  push to `main` deploys in about 30 seconds; `staging` deploys to
  `staging--breathing-records.netlify.app`.
- The repo is public on purpose. Everything it holds is already downloadable from
  the live site, and Netlify's free plan only builds an organization's repo if it
  is public (a private one fails every build with "Unsupported repository type").
  Never commit a secret here: the DJ Room key is a placeholder in
  `injection/dj-room-page.html` and its real value is set only in Squarespace.

## Staging on the real site

- Add `?brdev=1` to any page to load the `staging` branch in your browser only.
  It is sticky (localStorage) and cache-busted; a red STAGING badge shows it is on.
  `?brdev=0` exits. `notes/dev-bookmarklet.md` has a one-click toggle.
- Workflow: edit on `staging`, push, test on the live site with `?brdev=1`, then
  promote with `git switch main && git merge staging && git push`.

## Features in `js/header.js`

- **Profile icon and menu.** Nav links to `#profile` become a person icon with a
  dropdown: a greeting and "Logout" when signed in, "Login" when not.
  - Login opens Squarespace's own sign-in overlay (`UserAccountApi.signIn()`).
  - Logout: Squarespace exposes no logout method, and `/account/logout` only
    re-authenticates. The script sends the same `DELETE
    /api/site-users/account/session` request the native "Sign out" button sends,
    with the `crumb` and `siteUserCrumb` cookies as its two CSRF headers, then
    returns to `/`.
- **Account drawer suppression.** Squarespace opens a "Digital Products" drawer
  after sign-in. The script hides only that one, telling it apart from the sign-in
  overlay (which shares the same iframe) by the top-level `/account/*` URL.
- **DJ Room nav link.** Shown only to verified DJ members, checked once per
  session against the members-only check page and cached in sessionStorage. The DJ
  Room page itself is a Squarespace member page, so the link is a convenience, not
  the access control.

## DJ Room player hand-off

The DJ Room page's own Page Header Code Injection (`injection/dj-room-page.html`,
then `injection/dj-room-page-script.html`) signs every link and embedded widget
pointing at the track player with the signed-in member's identity, using an HMAC
key. Squarespace serves page-level injection only to signed-in members of that
page, which keeps the key off the public site. The player verifies the signature
and rejects tokens older than 10 minutes; the page refreshes them every 8 minutes.
These two snippets are pasted into Squarespace by hand and need no Netlify deploy.

## Debugging notes

- Console noise that is not a problem: `c.1password.com/... 404` (a password
  manager extension) and `webhook.squarespace.com/.../csp/events 401`
  (Squarespace's own reporting).
- Headless check of what the live page renders (runs the JS):
  `chrome --headless=new --disable-gpu --virtual-time-budget=10000 --dump-dom "https://breathingrecords.com/?brdev=1"`.
  Signed-in flows (login, logout, DJ Room) can only be tested in a real browser.
- If deploys stop: check the Netlify Deploys page for the error first. Each failed
  push is listed there with its reason.
