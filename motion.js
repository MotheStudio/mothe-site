const experience = document.querySelector(".experience");
const scene = experience.querySelector(".scene");
const travel = experience.querySelector(".scene-travel");
const hero = scene.querySelector(".hero");
const reading = scene.querySelector(".reading-view");
const showIdea = hero.querySelector("[data-show-idea]");
const films = [...hero.querySelectorAll("video")];
const showPhotos = reading.querySelector("[data-show-photos]");
const lines = reading.querySelectorAll(".manifesto-line");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const mobileLayout = window.matchMedia("(max-width: 767px), (max-height: 500px) and (pointer: coarse)");
const gallery = hero.querySelector(".gallery");
const galleryCount = hero.querySelector(".gallery-count");
const frames = [...gallery.querySelectorAll(".campaign-frame")];
const visibleFilms = new Set();
const filmStates = new Map();

let frame = 0;
let viewFrame = 0;
let openingTimer;
let filmsVisible = true;

function shouldPlay(film) {
  const state = filmStates.get(film);
  const automatic = !reducedMotion.matches && !navigator.connection?.saveData;
  return filmsVisible && visibleFilms.has(film) && !document.hidden
    && !state.userPaused && (state.userStarted || automatic);
}

function syncFilmButton(film) {
  const { button, name } = filmStates.get(film);
  const playing = !film.paused && !film.ended;
  button.textContent = playing ? "Pause film" : "Play film";
  button.setAttribute("aria-label", `${playing ? "Pause" : "Play"} ${name} film`);
}

function startFilm(film, fromGesture = false) {
  const state = filmStates.get(film);
  if (!fromGesture && (state.pending || state.blocked)) return;

  // Both properties and attributes are needed for reliable inline iOS playback.
  film.muted = true;
  film.defaultMuted = true;
  film.playsInline = true;
  state.pending = true;
  const attempt = film.play();
  Promise.resolve(attempt).then(() => {
    state.blocked = false;
    if (!shouldPlay(film)) film.pause();
  }).catch((error) => {
    // Low Power Mode and browser autoplay policies need a real user tap.
    // Do not swallow the rejection and leave an apparently broken poster.
    if (error.name !== "AbortError") state.blocked = true;
  }).finally(() => {
    state.pending = false;
    syncFilmButton(film);
  });
}

function updatePlayback() {
  for (const film of films) {
    if (shouldPlay(film)) {
      if (film.paused) startFilm(film);
    } else if (!film.paused) {
      film.pause();
    }
  }
}

for (const film of films) {
  const card = film.closest(".campaign-film");
  const button = card.querySelector(".film-toggle");
  const errorMessage = card.querySelector(".film-error");
  const state = { button, name: card.dataset.filmName, pending: false,
    blocked: false, userPaused: false, userStarted: false };
  filmStates.set(film, state);
  film.muted = true;
  film.defaultMuted = true;
  film.playsInline = true;
  film.controls = false;
  button.hidden = false;

  button.addEventListener("click", () => {
    cancelOpening();
    if (!film.paused) {
      state.userPaused = true;
      film.pause();
    } else {
      state.userPaused = false;
      state.userStarted = true;
      state.blocked = false;
      visibleFilms.add(film);
      // Call play synchronously inside the tap; awaiting first loses iOS activation.
      startFilm(film, true);
    }
  });
  film.addEventListener("playing", () => {
    errorMessage.hidden = true;
    syncFilmButton(film);
  });
  film.addEventListener("pause", () => syncFilmButton(film));
  film.addEventListener("error", () => {
    state.blocked = true;
    film.controls = true;
    button.hidden = true;
    errorMessage.hidden = false;
  });
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.15) visibleFilms.add(entry.target);
      else visibleFilms.delete(entry.target);
    }
    updatePlayback();
  }, { threshold: [0, 0.15] });
  films.forEach((film) => observer.observe(film));
} else {
  films.forEach((film) => visibleFilms.add(film));
}

function range(progress, start, end) {
  const value = Math.max(0, Math.min(1, (progress - start) / (end - start)));
  return value * value * (3 - 2 * value);
}

function render() {
  frame = 0;
  if (mobileLayout.matches) {
    // Phones show a single screen: wordmark, a gallery to swipe, and the studio line.
    hero.inert = false;
    reading.inert = true;
    filmsVisible = true;
    updatePlayback();
    return;
  }

  const progress = -experience.getBoundingClientRect().top / Math.max(1, travel.offsetHeight);
  const readingActive = progress >= 0.5;
  const reduce = reducedMotion.matches;
  const reveal = reduce ? Number(readingActive) : range(progress, 0.3, 0.59);
  const photoProgress = reduce ? 0 : range(progress, 0.04, 1);
  const activeElement = document.activeElement;
  const focusTarget = readingActive && hero.contains(activeElement)
    ? showPhotos
    : !readingActive && reading.contains(activeElement) ? showIdea : null;

  const mastFade = range(progress, 0.13, 0.55);
  scene.style.setProperty("--photo-progress", photoProgress);
  scene.style.setProperty("--mast-opacity", 1 - mastFade);
  scene.style.setProperty("--mast-shift", `${-24 * mastFade}px`);
  scene.style.setProperty("--hero-cover", `${(1 - reveal) * 100}%`);
  scene.style.setProperty("--hero-visibility", (reduce ? readingActive : progress >= 0.998) ? "hidden" : "visible");
  scene.style.setProperty("--reading-opacity", reveal);
  lines.forEach((line, index) => {
    const start = 0.33 + index * 0.09;
    const visible = reduce ? 1 : range(progress, start, start + 0.27);
    line.style.setProperty("--line-reveal", visible);
  });

  hero.inert = readingActive;
  reading.inert = !readingActive;
  filmsVisible = !readingActive;
  updatePlayback();
  if (focusTarget) focusTarget.focus({ preventScroll: true });
}

function scheduleRender() {
  if (!frame) frame = requestAnimationFrame(render);
}

function cancelOpening() {
  clearTimeout(openingTimer);
}

function cancelViewChange() {
  cancelOpening();
  cancelAnimationFrame(viewFrame);
}

function goToView(position) {
  cancelViewChange();
  if (mobileLayout.matches) return;
  const from = window.scrollY;
  const target = from + experience.getBoundingClientRect().top + travel.offsetHeight * position;
  if (reducedMotion.matches) {
    window.scrollTo({ top: target, behavior: "instant" });
    return;
  }

  const duration = 1800;
  const start = performance.now();
  function step(now) {
    const progress = (now - start) / duration;
    window.scrollTo({ top: from + (target - from) * range(progress, 0, 1), behavior: "instant" });
    if (progress < 1) viewFrame = requestAnimationFrame(step);
  }
  viewFrame = requestAnimationFrame(step);
}

// Phones have no film button: a tap on a film pauses or plays it.
// The same tap starts a film when autoplay is refused (Low Power Mode).
for (const film of films) {
  film.closest(".campaign-film").addEventListener("click", (event) => {
    if (!mobileLayout.matches || event.target.closest("button, a")) return;
    const state = filmStates.get(film);
    if (!film.paused) {
      state.userPaused = true;
      film.pause();
    } else {
      state.userPaused = false;
      state.userStarted = true;
      state.blocked = false;
      visibleFilms.add(film);
      startFilm(film, true);
    }
  });
}

// Phone gallery counter: the frame nearest the left edge is the current one.
function updateCount() {
  const edge = gallery.getBoundingClientRect().left;
  let current = 0;
  frames.forEach((item, index) => {
    if (item.getBoundingClientRect().left - edge < item.offsetWidth / 2) current = index;
  });
  if (gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 2) current = frames.length - 1;
  galleryCount.textContent = `0${current + 1} / 0${frames.length}`;
}
gallery.addEventListener("scroll", updateCount, { passive: true });

experience.classList.add("is-interactive");
hero.hidden = false;
showPhotos.hidden = false;
showIdea.addEventListener("click", () => goToView(1));
showPhotos.addEventListener("click", () => goToView(0));
document.addEventListener("visibilitychange", updatePlayback);
window.addEventListener("pagehide", () => films.forEach((film) => film.pause()));
window.addEventListener("pageshow", scheduleRender);
window.addEventListener("scroll", () => {
  cancelOpening();
  scheduleRender();
}, { passive: true });
window.addEventListener("resize", scheduleRender, { passive: true });
window.addEventListener("wheel", cancelViewChange, { passive: true });
window.addEventListener("pointerdown", cancelViewChange, { passive: true });
window.addEventListener("keydown", cancelViewChange);
mobileLayout.addEventListener("change", () => {
  cancelViewChange();
  scheduleRender();
});
reducedMotion.addEventListener("change", () => {
  cancelViewChange();
  for (const state of filmStates.values()) state.userStarted = false;
  scheduleRender();
});

// Keep the desktop introduction; never move a phone user's page automatically.
if (!mobileLayout.matches && window.scrollY === 0) {
  if (reducedMotion.matches) goToView(1);
  else openingTimer = setTimeout(() => goToView(1), 4000);
}
render();
