const pageContent = document.querySelector("main");
const pageDirectory = new URL(".", location.href).href;
let exitAnimation;

function enterPage() {
  pageContent.animate?.([
    { opacity: .42, transform: "translateY(18px)" },
    { opacity: 1, transform: "translateY(0)" }
  ], { duration: 420, easing: "ease-out" });
}

function revealOnScroll() {
  if (!("IntersectionObserver" in window) || typeof pageContent.animate !== "function") return;

  const targets = pageContent.querySelectorAll([
    ":scope > section:not(#home, .portfolio-section, .timeline-section, .award-section)",
    ".portfolio-section > header",
    ".portfolio-feature",
    ".portfolio-grid > .portfolio-card",
    ".portfolio-section > .portfolio-list > .detail-panel",
    ".portfolio-subsection > h3",
    ".portfolio-subsection > .portfolio-list > .detail-panel",
    ".role-history",
    ".timeline > li",
    ".award-section > h2",
    ".award-topic > h3",
    ".award-list > li",
    ".contact-layout > *"
  ].join(", "));
  const fades = new WeakMap();

  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) {
        fades.get(target)?.cancel();
        fades.delete(target);
        target.setAttribute("data-scroll-pending", "");
      } else if (target.hasAttribute("data-scroll-pending")) {
        target.removeAttribute("data-scroll-pending");
        if (!target.matches(":focus-within")) {
          const fade = target.animate([{ opacity: .08 }, { opacity: 1 }], {
            duration: 480, easing: "ease-out"
          });
          fades.set(target, fade);
        }
      }
    }
  });

  const offscreen = Array.from(targets).filter(item => {
    const { top, bottom } = item.getBoundingClientRect();
    return top >= window.innerHeight || bottom <= 0;
  });
  offscreen.forEach(item => item.setAttribute("data-scroll-pending", ""));
  targets.forEach(item => observer.observe(item));

  pageContent.addEventListener("focusin", event => {
    const item = event.target.closest("[data-scroll-pending]");
    item?.removeAttribute("data-scroll-pending");
  });
}

revealOnScroll();
enterPage();

document.addEventListener("click", event => {
  if (typeof pageContent.animate !== "function" || event.defaultPrevented || event.button !== 0 ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

  const link = event.target.closest("a[href]");
  if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;

  const destination = new URL(link.href);
  if (destination.protocol !== location.protocol || destination.pathname === location.pathname ||
      !destination.pathname.endsWith(".html") || new URL(".", destination).href !== pageDirectory) return;

  event.preventDefault();
  if (exitAnimation) return;

  const { opacity, transform } = getComputedStyle(pageContent);
  exitAnimation = pageContent.animate([
    { opacity, transform },
    { opacity: .24, transform: "translateY(-12px)" }
  ], { duration: 170, easing: "ease-in", fill: "forwards" });
  exitAnimation.onfinish = () => location.assign(destination.href);
});

window.addEventListener("pageshow", event => {
  if (!event.persisted) return;
  exitAnimation?.cancel();
  exitAnimation = undefined;
  enterPage();
});

const controls = ".button, .text-action, .carousel-controls button, .viewer-actions button, .viewer-actions a, [data-close], .mobile-nav > summary";
document.querySelectorAll(controls).forEach(control => {
  let animation;

  function move(transform, duration = 180) {
    const start = getComputedStyle(control).transform;
    animation?.cancel();
    animation = control.animate?.([{ transform: start }, { transform }], {
      duration, easing: "ease-out", fill: transform === "none" ? "none" : "forwards"
    });
  }

  function release() {
    move(control.matches(":hover") ? "translateY(-4px)" : "none");
  }

  control.addEventListener("pointerenter", event => {
    if (event.pointerType !== "touch") move("translateY(-4px)");
  });
  control.addEventListener("pointerleave", () => move("none"));
  control.addEventListener("pointerdown", () => move("translateY(2px) scale(.93)", 75));
  control.addEventListener("pointerup", event => {
    if (event.pointerType === "touch") move("none");
    else release();
  });
  control.addEventListener("pointercancel", () => move("none"));
  control.addEventListener("blur", () => move("none"));
});

document.querySelectorAll(".detail-panel, .mobile-nav").forEach(panel => {
  panel.addEventListener("toggle", () => {
    if (!panel.open) return;
    panel.querySelector(":scope > :is(.detail-body, nav)")?.animate?.([
      { opacity: .35, transform: "translateY(-9px)" },
      { opacity: 1, transform: "translateY(0)" }
    ], { duration: 330, easing: "ease-out" });
  });
});
