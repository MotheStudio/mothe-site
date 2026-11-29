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

let frame = 0;
let viewFrame = 0;
let openingTimer;
let filmsVisible = false;
let playing;

function updatePlayback() {
  const shouldPlay = !reducedMotion.matches && filmsVisible && !document.hidden;
  if (shouldPlay === playing) return;

  playing = shouldPlay;
  for (const film of films) {
    if (shouldPlay) film.play().catch(() => {});
    else film.pause();
  }
}

function range(progress, start, end) {
  const value = Math.max(0, Math.min(1, (progress - start) / (end - start)));
  return value * value * (3 - 2 * value);
}

function render() {
  frame = 0;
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
  filmsVisible = reduce ? !readingActive : progress < 0.998;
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

experience.classList.add("is-interactive");
hero.hidden = false;
showPhotos.hidden = false;
showIdea.addEventListener("click", () => goToView(1));
showPhotos.addEventListener("click", () => goToView(0));
document.addEventListener("visibilitychange", updatePlayback);
window.addEventListener("scroll", () => {
  cancelOpening();
  scheduleRender();
}, { passive: true });
window.addEventListener("resize", scheduleRender, { passive: true });
window.addEventListener("wheel", cancelViewChange, { passive: true });
window.addEventListener("pointerdown", cancelViewChange, { passive: true });
window.addEventListener("keydown", cancelViewChange);
reducedMotion.addEventListener("change", () => {
  cancelViewChange();
  scheduleRender();
});

if (window.scrollY === 0) {
  if (reducedMotion.matches) goToView(1);
  else openingTimer = setTimeout(() => goToView(1), 4000);
}
render();
