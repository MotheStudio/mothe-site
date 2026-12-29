// Soft page changes: the page fades out to Night before an internal link opens,
// and every page fades in when it loads (the fade-in itself is CSS, see "page-in").
(() => {
  const root = document.documentElement;
  const OUT_MS = 280;

  // Coming back with the browser's Back button restores the page as it was left.
  window.addEventListener("pageshow", () => root.classList.remove("leaving"));

  // The fade-in is held (class "hold", set in the head) until the page and its
  // opening picture have loaded, so a reload also comes out of Night in one piece.
  const posters = [...document.querySelectorAll("video[poster]")].map((video) => {
    const picture = new Image();
    picture.src = video.poster;
    return picture.decode().catch(() => {});
  });
  const loaded = new Promise((done) => (document.readyState === "complete" ? done() : window.addEventListener("load", done, { once: true })));
  const show = () => root.classList.add("ready");
  Promise.all([loaded, ...posters]).then(show);
  setTimeout(show, 1800);

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest && event.target.closest("a[href]");
    if (!link || link.target || link.hasAttribute("download")) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin) return;
    // A link to another place on the same page is not a page change.
    if (url.pathname === location.pathname && url.search === location.search) return;
    event.preventDefault();
    root.classList.add("leaving");
    setTimeout(() => { location.href = url.href; }, OUT_MS);
  });
})();
