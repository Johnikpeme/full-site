/* Dash Studios Interactive — once the page is scrolled, the fixed header gets a
   solid backing bar and a compact logo so page content passes cleanly
   underneath it instead of showing through. At the top of a page the header
   floats over the hero exactly as before. */
(function () {
  function init() {
    var nav = document.querySelector(".nav_component");
    if (!nav) return;
    var homeHero = document.querySelector(".hero_home_wrap");
    var ticking = false;

    function threshold() {
      // On the home page the header stays floating until the runner hero has played out
      return homeHero ? window.innerHeight * 0.6 : 24;
    }
    function update() {
      ticking = false;
      nav.classList.toggle("is-scrolled", (window.scrollY || window.pageYOffset) > threshold());
    }
    function onScroll() {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }
    // Games submenu. Desktop: the dropdown chips match the height of the
    // "Our Games" chip. Mobile menu: a toggle opens the list of games.
    document.querySelectorAll(".nav_links_item.has-sub").forEach(function (item) {
      var link = item.querySelector(".nav_links_link");
      var sub = item.querySelector(".nav_sub");
      if (!link || !sub || item.classList.contains("has-toggle")) return;
      function size() { if (link.offsetHeight) item.style.setProperty("--nav-chip-h", link.offsetHeight + "px"); }
      size();
      window.addEventListener("resize", size);
      var toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "nav_sub_toggle";
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Show games");
      toggle.addEventListener("click", function () {
        var open = item.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      item.insertBefore(toggle, sub);
      item.classList.add("has-toggle");
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

/* Clean addresses — on the live site pages show as dashstudios.tech/careers
   rather than dashstudios.tech/careers.html. The files keep their .html names
   (so the site still opens straight from a folder); once the page is served
   from a host that answers extension-less addresses (GitHub Pages does), the
   address bar and every internal link are switched to the clean form. */
(function () {
  if (!/^https?:$/.test(location.protocol)) return;        // opened from disk: leave as is
  var KEY = "dsiCleanUrls";

  function clean(url) {
    // "careers.html#apply" -> "careers#apply", "index.html" -> "./", "../index.html" -> "../"
    var m = /^([^?#]*?)(index)?\.html([?#].*)?$/.exec(url);
    if (!m) return url;
    var base = m[1];
    if (m[2]) base = base === "" ? "./" : base;             // index -> its folder
    return base + (m[3] || "");
  }
  function internal(href) {
    return href && /\.html([?#]|$)/.test(href) && !/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href);
  }
  function apply() {
    var path = location.pathname.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
    if (path !== location.pathname) history.replaceState(history.state, "", path + location.search + location.hash);
    document.querySelectorAll("a[href]").forEach(function (a) {
      var href = a.getAttribute("href");
      if (internal(href)) a.setAttribute("href", clean(href));
    });
  }
  function run() {
    var known = null;
    try { known = sessionStorage.getItem(KEY); } catch (e) {}
    if (known === "yes") return apply();
    if (known === "no") return;
    if (!/\.html$/.test(location.pathname)) {               // already on a clean address, so the host supports them
      try { sessionStorage.setItem(KEY, "yes"); } catch (e) {}
      return apply();
    }
    // Ask the host once whether the clean address exists before switching to it
    fetch(location.pathname.replace(/\.html$/, ""), { method: "HEAD", cache: "no-store" })
      .then(function (res) {
        var ok = res.ok;
        try { sessionStorage.setItem(KEY, ok ? "yes" : "no"); } catch (e) {}
        if (ok) apply();
      })
      .catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
