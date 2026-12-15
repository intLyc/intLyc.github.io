(() => {
  const viewer = document.getElementById("diagram-viewer");
  if (!viewer?.showModal) return;

  for (const link of document.querySelectorAll(".paper-diagram")) {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      viewer.querySelector("img").src = link.href;
      viewer.querySelector("#diagram-name").textContent = link.dataset.name;
      viewer.querySelector("#diagram-caption").textContent =
        link.querySelector("img").alt;
      viewer.showModal();
    });
  }

  viewer.addEventListener("click", (event) => {
    if (event.target !== viewer) return;
    const { left, right, top, bottom } = viewer.getBoundingClientRect();
    if (
      event.clientX < left ||
      event.clientX > right ||
      event.clientY < top ||
      event.clientY > bottom
    ) {
      viewer.close();
    }
  });
})();
