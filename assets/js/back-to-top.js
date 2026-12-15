// Local implementation of the theme's back-to-top hook.
function addBackToTop() {
  const button = document.createElement("button");
  button.id = "back-to-top";
  button.type = "button";
  button.setAttribute("aria-label", "Back to top");
  button.textContent = "↑";
  document.body.append(button);
  const update = () => {
    button.hidden = window.scrollY < 500;
  };
  update();
  window.addEventListener("scroll", update, { passive: true });
  button.addEventListener("click", () => {
    document.querySelector("#navbar a")?.focus({ preventScroll: true });
    window.scrollTo({
      top: 0,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  });
}
