# Changelog

Record each customization: what changed, which file, and where it was pasted in Squarespace.

| Date | Change | File | Squarespace location |
|------|--------|------|----------------------|
| 2026-06-10 | Initial repo scaffold | — | — |
| 2026-10-27 | DJ Room player hand-off: "Open DJ Room player (beta)" button beside Browse all tracks, signed member identity in the link (hub BRE-90) | `js/header.js`, `injection/dj-room-page.html` | Header box (loader, unchanged) + DJ Room page header injection (key) |
| 2026-10-28 | DJ Room: Browse All Tracks opens the hub player signed in; Featured/Recent widgets signed in (stand-in for header.js while Netlify is down) | injection/dj-room-page-script.html | DJ Room page > Page Header Code Injection, below the key line |
| 2026-12-04 | Repo made public so Netlify's free plan deploys it again (every push since 2026-10-28 had failed); history squashed; notes rewritten as `notes/status.md` | repo, `notes/` | none |
| 2026-12-04 | DJ Room menu button no longer shown to a non-member who opens the DJ Room page (they saw it on every page for 5 min); the header always asks /dj-check | `js/header.js` | none |
