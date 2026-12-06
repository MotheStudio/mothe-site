// Cookie consent for mothe.studio (UK GDPR and PECR).
// Analytics stays off until the visitor presses "Accept". Nothing from Google
// Analytics or Microsoft Clarity loads before that, and the choice can be
// changed at any time from the "Cookies" link.
(() => {
  const GA_ID = "G-EJWF260HVR";
  const CLARITY_ID = "zp1j4bso8u";
  const STORAGE_KEY = "mothe-consent";
  const CONSENT_VERSION = 1;

  function readChoice() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return saved && saved.v === CONSENT_VERSION ? saved.analytics : null;
    } catch {
      return null;
    }
  }

  function saveChoice(analytics) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: CONSENT_VERSION, analytics, at: new Date().toISOString() }));
    } catch {}
  }

  let analyticsLoaded = false;

  function loadAnalytics() {
    if (analyticsLoaded) return;
    analyticsLoaded = true;

    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "granted",
    });
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    const ga = document.createElement("script");
    ga.async = true;
    ga.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(ga);

    window.clarity = window.clarity || function clarity() { (window.clarity.q = window.clarity.q || []).push(arguments); };
    window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
    const cl = document.createElement("script");
    cl.async = true;
    cl.src = `https://www.clarity.ms/tag/${CLARITY_ID}`;
    document.head.appendChild(cl);
  }

  function clearAnalyticsCookies() {
    const names = document.cookie.split(";").map((c) => c.split("=")[0].trim());
    const domains = ["", location.hostname, `.${location.hostname.replace(/^www\./, "")}`];
    for (const name of names) {
      if (!/^(_ga|_gid|_gat|_clck|_clsk|CLID|MUID)/.test(name)) continue;
      for (const domain of domains) {
        document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ""}`;
      }
    }
  }

  const banner = document.createElement("section");
  banner.className = "consent";
  banner.setAttribute("aria-label", "Cookie preferences");
  banner.hidden = true;
  banner.innerHTML = `
    <p class="consent-text">We’d like to use analytics cookies (Google Analytics and Microsoft Clarity) to understand how the site is used. They stay off unless you accept. <a href="privacy.html">Privacy &amp; cookies</a></p>
    <div class="consent-actions">
      <button type="button" data-consent="reject">Reject</button>
      <button type="button" data-consent="accept">Accept</button>
    </div>`;

  function showBanner() {
    banner.hidden = false;
  }

  banner.addEventListener("click", (event) => {
    const button = event.target.closest("[data-consent]");
    if (!button) return;
    const accepted = button.dataset.consent === "accept";
    const wasLoaded = analyticsLoaded;
    saveChoice(accepted);
    banner.hidden = true;
    if (accepted) {
      loadAnalytics();
    } else if (wasLoaded) {
      window.clarity?.("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
      clearAnalyticsCookies();
      location.reload();
    } else {
      clearAnalyticsCookies();
    }
  });

  function init() {
    document.body.appendChild(banner);
    document.querySelectorAll("[data-cookie-settings]").forEach((el) => {
      el.addEventListener("click", (event) => {
        event.preventDefault();
        showBanner();
        banner.querySelector("button").focus();
      });
    });

    const choice = readChoice();
    if (choice === true) loadAnalytics();
    else if (choice === null) showBanner();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
