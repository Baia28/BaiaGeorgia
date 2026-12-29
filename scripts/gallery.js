// The original image link remains usable when scripting is disabled.
const viewer = document.querySelector(".image-viewer");
const viewerImage = viewer.querySelector("img");
const imagePosition = viewer.querySelector(".viewer-position");
const fullImage = viewer.querySelector(".full-image");
const closeImage = viewer.querySelector("[data-close]");
const previousImage = viewer.querySelector('[data-step="-1"]');
const nextImage = viewer.querySelector('[data-step="1"]');

let galleryImages = [];
let currentImage = 0;
let viewerMotion;
let viewerClosing = false;

function displayImage() {
  const item = galleryImages[currentImage];
  viewerImage.src = item.href;
  viewerImage.alt = item.querySelector("img").alt;
  imagePosition.textContent = `${currentImage + 1} of ${galleryImages.length}`;
  fullImage.href = item.href;
  previousImage.disabled = galleryImages.length < 2;
  nextImage.disabled = galleryImages.length < 2;
}

function stepImage(direction) {
  currentImage = (currentImage + direction + galleryImages.length) % galleryImages.length;
  displayImage();
  viewerImage.getAnimations?.().forEach(effect => effect.cancel());
  viewerImage.animate?.([{ opacity: .35 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
}

function dismissViewer() {
  if (viewerClosing) return;
  if (typeof viewer.animate !== "function") {
    viewer.close();
    return;
  }

  viewerClosing = true;
  const { opacity, transform } = getComputedStyle(viewer);
  viewerMotion?.cancel();
  viewerMotion = viewer.animate([
    { opacity, transform },
    { opacity: 0, transform: "translateY(14px) scale(.94)" }
  ], { duration: 180, easing: "ease-in", fill: "forwards" });
  viewerMotion.onfinish = () => {
    viewer.close();
    viewerMotion.cancel();
    viewerClosing = false;
  };
}

document.addEventListener("click", event => {
  const item = event.target.closest("a[data-image]");
  if (!item || typeof viewer.showModal !== "function" || event.defaultPrevented ||
      event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

  event.preventDefault();
  const album = item.closest("[data-album]");
  galleryImages = album ? [...album.querySelectorAll("[data-image]")] : [item];
  currentImage = galleryImages.indexOf(item);
  displayImage();
  viewer.showModal();
  viewerMotion = viewer.animate?.([
    { opacity: 0, transform: "translateY(26px) scale(.88)" },
    { opacity: 1, transform: "none" }
  ], { duration: 360, easing: "cubic-bezier(.19, .75, .25, 1)" });
});

previousImage.addEventListener("click", () => stepImage(-1));
nextImage.addEventListener("click", () => stepImage(1));
closeImage.addEventListener("click", dismissViewer);
viewer.addEventListener("cancel", event => {
  event.preventDefault();
  dismissViewer();
});
viewer.addEventListener("click", event => {
  if (event.target !== viewer) return;
  const box = viewer.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) dismissViewer();
});
viewer.addEventListener("keydown", event => {
  if (galleryImages.length < 2) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    stepImage(event.key === "ArrowLeft" ? -1 : 1);
  }
});

document.querySelectorAll(".carousel-track").forEach(track => {
  const controls = track.nextElementSibling;
  const position = controls.querySelector(".carousel-position");
  const count = track.children.length;
  const currentSlide = () => Math.min(count - 1, Math.round(track.scrollLeft / track.clientWidth));
  function move(direction) {
    const next = (currentSlide() + direction + count) % count;
    track.scrollTo({ left: next * track.clientWidth });
    if (track.contains(document.activeElement)) {
      track.children[next].querySelector("a").focus({ preventScroll: true });
    }
  }

  controls.hidden = false;
  controls.addEventListener("click", event => {
    const button = event.target.closest("[data-slide]");
    if (button) move(Number(button.dataset.slide));
  });
  track.addEventListener("scroll", () => {
    const label = `${currentSlide() + 1} / ${count}`;
    if (position.textContent !== label) position.textContent = label;
  });
  track.parentElement.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1);
    }
  });
});

function revealLinkedEvidence() {
  const target = document.getElementById(window.location.hash.slice(1));
  if (!target) return;
  const disclosure = target.matches(".award-list > li") ? target.querySelector("details") : target.closest("details");
  if (disclosure) {
    disclosure.open = true;
    target.scrollIntoView();
  }
}

window.addEventListener("hashchange", revealLinkedEvidence);
revealLinkedEvidence();
