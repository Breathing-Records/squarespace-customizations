/*
 * Breathing Records - HEADER scripts
 * Mirrors Squarespace: Settings > Advanced > Code Injection > Header
 * Served via Netlify; pulled in by injection/header.html.
 */

// Dev-mode indicator: shows a STAGING badge when loaded via ?brdev=1
(function () {
  var dev = false;
  try { dev = localStorage.getItem("brdev") === "1"; } catch (e) {}
  if (!dev) return;

  var badge = document.createElement("div");
  badge.textContent = "STAGING";
  badge.style.cssText = [
    "position:fixed", "bottom:12px", "right:12px", "z-index:99999",
    "background:#c0392b", "color:#fff", "font:600 12px/1 sans-serif",
    "padding:6px 10px", "border-radius:4px", "letter-spacing:1px",
    "opacity:0.85", "pointer-events:none"
  ].join(";");
  var add = function () { document.body.appendChild(badge); };
  if (document.body) add();
  else document.addEventListener("DOMContentLoaded", add);
})();




// Profile icon + dropdown menu (Login when logged out, Logout when logged in)
(function () {
  var LOGIN_URL = "/account/login"; // fallback if UserAccountApi unavailable
  var NAV_SELECTOR = 'a[href="#profile"]';
  var LOGOUT_RETURN_TO = "/"; // where to land after logging out

  // Person icon; uses currentColor so it matches the nav's text color.
  var ICON_SVG =
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" ' +
    'stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
    'stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    '<circle cx="12" cy="8" r="4"></circle>' +
    '<path d="M4 20c0-4 4-6 8-6s8 2 8 6"></path></svg>';

  var menu, action, nameEl;

  function isAuthed() {
    try {
      return !!(window.UserAccountApi &&
        typeof window.UserAccountApi.isUserAuthenticated === "function" &&
        window.UserAccountApi.isUserAuthenticated());
    } catch (e) {
      return false;
    }
  }

  function getCookie(name) {
    var m = document.cookie.match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)"));
    return m ? m[1] : "";
  }

  function doLogout(returnTo) {
    // Squarespace's customer-account sign-out is a DELETE on the site-user
    // session. UserAccountApi exposes no logout method, and openAccountScreen()
    // just navigates to a reauthenticate page, so we replicate the request the
    // native "Sign out" button fires from inside the /account/frame iframe.
    // The two required tokens live in JS-readable cookies:
    //   crumb         -> x-csrf-token
    //   siteUserCrumb -> x-siteuser-xsrf-token
    var dest = returnTo || "/";

    try { sessionStorage.removeItem("br_is_dj"); } catch (e) {}

    fetch("/api/site-users/account/session?cloneCart=false", {
      method: "DELETE",
      mode: "cors",
      credentials: "include",
      headers: {
        "accept": "application/json, text/plain, */*",
        "x-csrf-token": getCookie("crumb"),
        "x-siteuser-xsrf-token": getCookie("siteUserCrumb")
      }
    })
      .then(function () { location.href = dest; })
      .catch(function () { location.href = dest; });
  }

  function buildMenu() {
    if (menu) return;
    menu = document.createElement("div");
    menu.className = "br-profile-menu";
    menu.style.cssText = [
      "position:fixed", "display:none", "z-index:99999",
      "min-width:140px", "background:#fff", "border:1px solid #e2e2e2",
      "border-radius:8px", "box-shadow:0 6px 20px rgba(0,0,0,0.15)",
      "padding:6px", "font:500 14px/1.2 sans-serif"
    ].join(";");

    action = document.createElement("a");
    action.className = "br-profile-action";
    action.href = "#";
    action.style.cssText = [
      "display:block", "padding:10px 14px", "color:#111",
      "text-decoration:none", "border-radius:6px", "cursor:pointer",
      "white-space:nowrap"
    ].join(";");
    action.addEventListener("mouseenter", function () { action.style.background = "#f2f2f2"; });
    action.addEventListener("mouseleave", function () { action.style.background = "transparent"; });
    action.addEventListener("click", function (e) {
      e.preventDefault();
      closeMenu();
      if (isAuthed()) doLogout(LOGOUT_RETURN_TO);
      else if (window.UserAccountApi && typeof window.UserAccountApi.signIn === "function")
        window.UserAccountApi.signIn();
      else location.href = LOGIN_URL;
    });

    nameEl = document.createElement("div");
    nameEl.className = "br-profile-name";
    nameEl.textContent = "Welcome!";
    nameEl.style.cssText = [
      "display:none", "padding:10px 14px 4px", "color:#555",
      "font-size:13px", "white-space:nowrap"
    ].join(";");

    var divider = document.createElement("div");
    divider.style.cssText = "display:none;margin:4px 8px;border-top:1px solid #e2e2e2;";
    divider.className = "br-profile-divider";

    menu.appendChild(nameEl);
    menu.appendChild(divider);
    menu.appendChild(action);
    document.body.appendChild(menu);
  }

  function updateMenuLabel() {
    if (!action) return;
    var authed = isAuthed();
    action.textContent = authed ? "Logout" : "Login";
    if (nameEl) {
      var show = authed ? "block" : "none";
      nameEl.style.display = show;
      if (nameEl.nextSibling) nameEl.nextSibling.style.display = show;
    }
  }

  function openMenu(anchor) {
    if (!menu || !anchor) return;
    updateMenuLabel();
    // Measure off-screen, then right-align the menu under the icon.
    menu.style.left = "-9999px";
    menu.style.display = "block";
    var mw = menu.offsetWidth;
    var r = anchor.getBoundingClientRect();
    var left = Math.max(8, Math.min(r.right - mw, window.innerWidth - mw - 8));
    menu.style.top = (r.bottom + 8) + "px";
    menu.style.left = left + "px";
  }

  function closeMenu() { if (menu) menu.style.display = "none"; }

  function isOpen() { return menu && menu.style.display === "block"; }

  function setupIcon() {
    var links = document.querySelectorAll(NAV_SELECTOR);
    if (!links.length) return;
    buildMenu();

    Array.prototype.forEach.call(links, function (a) {
      if (a.getAttribute("data-br-profile") === "1") return;
      a.setAttribute("data-br-profile", "1");
      a.setAttribute("aria-label", "Account");
      a.innerHTML = ICON_SVG;
      a.style.display = "inline-flex";
      a.style.alignItems = "center";

      a.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (isOpen()) closeMenu();
        else openMenu(a);
      });
    });

    updateMenuLabel();
  }

  // Close the menu on outside click, Escape, scroll, or resize.
  document.addEventListener("click", function (e) {
    if (!isOpen()) return;
    if (e.target.closest(".br-profile-menu")) return;
    if (e.target.closest(NAV_SELECTOR)) return;
    closeMenu();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });
  window.addEventListener("scroll", closeMenu, true);
  window.addEventListener("resize", closeMenu);

  function init() {
    setupIcon();
  }

  document.addEventListener("DOMContentLoaded", init);
  window.addEventListener("pageshow", init);
  window.addEventListener("focus", updateMenuLabel);

  // Retry for late-rendering nav and late-loading UserAccountApi.
  setTimeout(setupIcon, 800);
  setTimeout(updateMenuLabel, 1500);
})();


// DJ Room nav link — injected only for verified DJ members.
// Reads the br_is_dj sessionStorage cache set by /room. If not cached,
// hits /dj-check once to check. Never shows the link to non-DJs.
(function () {
  var DJ_URL = [31, 44, 90, 100, 67, 111, 26, 97, 72, 50].reverse().map(function (c, i) {
    return String.fromCharCode(c ^ [29, 44, 11, 55][i % 4]);
  }).join("");
  var CACHE_KEY = "br_is_dj";
  var CACHE_TTL = 5 * 60 * 1000;
  var FAN_LINK_SELECTOR = 'a[href="/fan-room"]';

  function cacheGet() {
    try {
      var v = sessionStorage.getItem(CACHE_KEY);
      if (!v) return null;
      var o = JSON.parse(v);
      if (!o || Date.now() - o.t > CACHE_TTL) return null;
      return o.v;
    } catch (e) { return null; }
  }

  function injectLink() {
    if (document.querySelector('a[href="' + DJ_URL + '"].br-dj-nav')) return;

    var fanLink = document.querySelector(FAN_LINK_SELECTOR);
    if (!fanLink) return;

    // Squarespace may use <li> or <div> for nav items — try both.
    var fanItem = fanLink.closest("li") || fanLink.closest("div[class*='nav']") || fanLink.parentElement;
    if (!fanItem || !fanItem.parentNode) return;

    var item = document.createElement(fanItem.tagName);
    item.className = fanItem.className;

    var a = document.createElement("a");
    a.href = DJ_URL;
    a.className = fanLink.className + " br-dj-nav";
    // Copy non-href attributes (e.g. data-animation-role) so it blends in.
    Array.prototype.forEach.call(fanLink.attributes, function (attr) {
      if (attr.name !== "href" && attr.name !== "class") a.setAttribute(attr.name, attr.value);
    });
    a.textContent = "DJ Room";
    var onDjPage = location.pathname === DJ_URL;
    var pulse = onDjPage ? "" : "animation:br-dj-pulse 10s ease-in-out infinite;";
    a.style.cssText += ";border:2px solid #c0392b;color:#c0392b!important;padding:3px 12px;border-radius:999px;font-size:0.9em;" + pulse;

    if (!onDjPage && !document.getElementById("br-dj-nav-style")) {
      var style = document.createElement("style");
      style.id = "br-dj-nav-style";
      style.textContent = "@keyframes br-dj-pulse{0%,100%{box-shadow:0 0 0 0 rgba(192,57,43,0.5)}60%{box-shadow:0 0 0 6px rgba(192,57,43,0)}}";
      document.head.appendChild(style);
    }

    item.appendChild(a);
    fanItem.parentNode.insertBefore(item, fanItem);
  }

  function cacheSet(val) {
    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ v: val, t: Date.now() })); } catch (e) {}
  }

  function run() {
    // Being ON the DJ Room page proves nothing: a visitor who isn't a member
    // sees the same address with the plan's sign-up box. Trusting the path
    // here used to flag them as a DJ for the rest of the tab. Always ask
    // /dj-check, which only a signed-in DJ Room member can open.

    var cached = cacheGet();
    if (cached === true) { injectLink(); return; }

    // Guard on crumb cookie as a lightweight "logged in" signal.
    // Don't skip on cached===false: /room caches false when the user isn't
    // yet authenticated, so after they log in the cache is stale-false.
    var crumb = document.cookie.indexOf("crumb=") !== -1;
    if (!crumb) return;

    fetch("/dj-check?t=" + Date.now(), { credentials: "same-origin", cache: "no-store" })
      .then(function (r) { return r.text().then(function (t) { return { r: r, t: t }; }); })
      .then(function (o) {
        var txt = (o.t || "").toLowerCase();
        var looksLikeLogin = txt.indexOf("sqs-login") !== -1 ||
          txt.indexOf("log in") !== -1 || txt.indexOf("sign in") !== -1;
        var isDj = o.r && o.r.ok && !looksLikeLogin;
        cacheSet(isDj);
        if (isDj) injectLink();
      })
      .catch(function () {});
  }

  // Watch for the Fans nav link via MutationObserver — fires the moment it appears
  // regardless of how late Squarespace renders the nav.
  var _ran = false;
  function tryRun() {
    if (_ran) return;
    if (!document.querySelector(FAN_LINK_SELECTOR)) return;
    _ran = true;
    if (obs) obs.disconnect();
    run();
  }

  var obs = new MutationObserver(tryRun);
  obs.observe(document.documentElement, { childList: true, subtree: true });

  // Also try immediately and after short delays as a fast-path.
  tryRun();
  setTimeout(tryRun, 500);
  setTimeout(tryRun, 2000);
})();


// Suppress ONLY Squarespace's post-login customer-account drawer (the "Digital
// Products" dashboard that auto-opens after sign-in). Squarespace reuses the
// same iframe#accountFrame for the login/signup overlay, so we must never touch
// that one or those buttons break. The distinguisher: the dashboard runs as a
// top-level /account/* page (e.g. /account/digital-products), whereas a
// login/signup overlay leaves the top URL on the underlying content page.
(function () {
  function isDashboard() {
    var p = (location.pathname || "").toLowerCase();
    if (p.indexOf("/account") !== 0) return false;        // not the account area
    // ...but never treat an auth form as the dashboard.
    return !/\/(login|sign-?up|register|password|reauthenticate|reset)/.test(p);
  }

  function isLocked() {
    var de = document.documentElement, b = document.body;
    return getComputedStyle(de).overflow === "hidden" ||
      (b && getComputedStyle(b).overflow === "hidden");
  }

  function dismiss(frame) {
    if (frame.__brDismissed) return;
    frame.__brDismissed = true;
    frame.style.display = "none"; // hide just this dashboard instance (no flash)

    var tries = 0;
    var t = setInterval(function () {
      tries++;
      var gone = !document.getElementById("accountFrame"); // Squarespace removed it
      try {
        var doc = frame.contentDocument;
        if (doc) {
          var els = doc.querySelectorAll('button, a, [role="button"]');
          for (var i = 0; i < els.length; i++) {
            if ((els[i].textContent || "").trim().toLowerCase() === "close") {
              els[i].click(); // native close: removes iframe + restores scroll
              gone = true;
              break;
            }
          }
        }
      } catch (e) {}

      if (gone) {
        clearInterval(t);
      } else if (tries >= 50) { // ~5s: native close never fired
        clearInterval(t);
        // Last resort, only if the drawer left the page scroll-locked: tear it
        // down ourselves so the page can't get stuck behind a hidden iframe.
        if (isLocked()) {
          var f = document.getElementById("accountFrame");
          if (f && f.parentNode) f.parentNode.removeChild(f);
          document.documentElement.style.overflow = "";
          if (document.body) document.body.style.overflow = "";
        }
      }
    }, 100);
  }

  function check() {
    if (!isDashboard()) return;                 // leave login/signup overlays alone
    var frame = document.getElementById("accountFrame");
    if (frame) dismiss(frame);
  }

  function start() {
    if (!document.body) { setTimeout(start, 50); return; }
    new MutationObserver(check).observe(document.body, { childList: true });
    window.addEventListener("popstate", check); // URL may flip to /account after open
    check();
  }

  start();
})();

// The DJ Room player hand-off (hub BRE-90) lives in the DJ Room page's own
// header injection, injection/dj-room-page-script.html, not here.
