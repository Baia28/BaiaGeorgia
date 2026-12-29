const mobileMenu = document.querySelector(".mobile-nav");

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && mobileMenu.open && !document.querySelector("dialog[open]")) {
    mobileMenu.open = false;
    mobileMenu.querySelector("summary").focus();
  }
});

document.addEventListener("click", event => {
  if (!mobileMenu.contains(event.target)) mobileMenu.open = false;
});
