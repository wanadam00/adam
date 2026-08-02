document.addEventListener("DOMContentLoaded", () => {
  const dock = document.querySelector(".mobile-dock");
  if (!dock) return;

  const links = Array.from(dock.querySelectorAll(".nav-link"));
  if (!links.length) return;

  const indicator = document.createElement("span");
  indicator.className = "nav-indicator";
  indicator.setAttribute("aria-hidden", "true");
  dock.prepend(indicator);

  const isHomePage = /(^|\/)index\.html$/.test(location.pathname) || location.pathname.endsWith("/");
  let activeIndex = isHomePage
    ? Math.max(0, links.findIndex((link) => link.getAttribute("href") === location.hash))
    : Math.max(0, links.findIndex((link) => link.getAttribute("href")?.endsWith("#work")));

  const positionIndicator = (animate = true) => {
    const activeLink = links[activeIndex];
    if (!activeLink) return;
    indicator.style.transition = animate ? "" : "none";
    indicator.style.width = `${activeLink.offsetWidth}px`;
    indicator.style.transform = `translate3d(${activeLink.offsetLeft}px, 0, 0)`;
    if (!animate) requestAnimationFrame(() => { indicator.style.transition = ""; });
  };

  const select = (index, navigate = false) => {
    activeIndex = Math.max(0, Math.min(links.length - 1, index));
    links.forEach((link, linkIndex) => {
      const active = linkIndex === activeIndex;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    positionIndicator();
    if (navigate) links[activeIndex].click();
  };

  const initialActive = links.findIndex((link) => link.classList.contains("active"));
  select(initialActive >= 0 ? initialActive : activeIndex);

  links.forEach((link, index) => {
    link.addEventListener("click", () => select(index));
  });

  const observer = new MutationObserver(() => {
    const nextIndex = links.findIndex((link) => link.classList.contains("active"));
    if (nextIndex >= 0 && nextIndex !== activeIndex) {
      activeIndex = nextIndex;
      positionIndicator();
    }
  });
  links.forEach((link) => observer.observe(link, { attributes: true, attributeFilter: ["class"] }));

  let pointerId = null;
  let startX = 0;
  let dragX = 0;
  let startLeft = 0;
  let suppressPointerClick = false;

  dock.addEventListener("click", (event) => {
    if (suppressPointerClick && event.detail !== 0) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);

  dock.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointerId = event.pointerId;
    startX = event.clientX;
    dragX = 0;
    startLeft = links[activeIndex].offsetLeft;
    dock.classList.add("is-dragging");
    dock.setPointerCapture(pointerId);
  });

  dock.addEventListener("pointermove", (event) => {
    if (event.pointerId !== pointerId) return;
    dragX = event.clientX - startX;
    const minLeft = links[0].offsetLeft;
    const maxLeft = links.at(-1).offsetLeft;
    const nextLeft = Math.max(minLeft, Math.min(maxLeft, startLeft + dragX));
    indicator.style.transform = `translate3d(${nextLeft}px, 0, 0)`;
  });

  const finishDrag = (event) => {
    if (event.pointerId !== pointerId) return;
    dock.classList.remove("is-dragging");
    if (dock.hasPointerCapture(pointerId)) dock.releasePointerCapture(pointerId);
    pointerId = null;

    if (Math.abs(dragX) >= 34) {
      const direction = dragX < 0 ? 1 : -1;
      select(activeIndex + direction, true);
      suppressPointerClick = true;
      window.setTimeout(() => { suppressPointerClick = false; }, 350);
    } else {
      positionIndicator();
    }
  };

  dock.addEventListener("pointerup", finishDrag);
  dock.addEventListener("pointercancel", finishDrag);
  window.addEventListener("resize", () => positionIndicator(false));
  window.addEventListener("pageshow", () => positionIndicator(false));
});
