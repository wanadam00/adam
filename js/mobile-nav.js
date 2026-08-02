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
  let navigationLockIndex = null;
  let navigationLockTimer = null;

  const positionIndicator = (animate = true) => {
    const activeLink = links[activeIndex];
    if (!activeLink) return;
    indicator.style.transition = animate ? "" : "none";
    indicator.style.width = `${activeLink.offsetWidth}px`;
    indicator.style.transform = `translate3d(${activeLink.offsetLeft}px, 0, 0)`;
    if (!animate) requestAnimationFrame(() => { indicator.style.transition = ""; });
  };

  const select = (index) => {
    activeIndex = Math.max(0, Math.min(links.length - 1, index));
    links.forEach((link, linkIndex) => {
      const active = linkIndex === activeIndex;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    positionIndicator();
  };

  const holdSelection = (index) => {
    navigationLockIndex = index;
    window.clearTimeout(navigationLockTimer);
    select(index);
    navigationLockTimer = window.setTimeout(() => {
      const lockedIndex = navigationLockIndex;
      navigationLockIndex = null;
      if (lockedIndex !== null) select(lockedIndex);
    }, 1400);
  };

  const navigateTo = (index) => {
    select(index);
    const link = links[activeIndex];
    const href = link.getAttribute("href");
    if (!href) return;

    if (href.startsWith("#")) {
      const target = document.querySelector(href);
      if (!target) return;
      holdSelection(activeIndex);
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", href);
      return;
    }

    window.location.assign(link.href);
  };

  const initialActive = links.findIndex((link) => link.classList.contains("active"));
  select(initialActive >= 0 ? initialActive : activeIndex);

  links.forEach((link, index) => {
    link.addEventListener("click", () => {
      if (link.getAttribute("href")?.startsWith("#")) holdSelection(index);
      else select(index);
    });
  });

  const observer = new MutationObserver(() => {
    if (navigationLockIndex !== null) {
      const lockIsActive = links[navigationLockIndex].classList.contains("active");
      if (!lockIsActive) select(navigationLockIndex);
      return;
    }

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
  let dragLeft = 0;
  let suppressPointerClick = false;

  dock.addEventListener("click", (event) => {
    if (suppressPointerClick && event.detail !== 0) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);

  dock.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    navigationLockIndex = null;
    window.clearTimeout(navigationLockTimer);
    pointerId = event.pointerId;
    startX = event.clientX;
    dragX = 0;
    startLeft = links[activeIndex].offsetLeft;
    dragLeft = startLeft;
    dock.classList.add("is-dragging");
    dock.setPointerCapture(pointerId);
  });

  dock.addEventListener("pointermove", (event) => {
    if (event.pointerId !== pointerId) return;
    dragX = event.clientX - startX;
    const minLeft = links[0].offsetLeft;
    const maxLeft = links.at(-1).offsetLeft;
    dragLeft = Math.max(minLeft, Math.min(maxLeft, startLeft + dragX));
    indicator.style.transform = `translate3d(${dragLeft}px, 0, 0)`;
  });

  const finishDrag = (event) => {
    if (event.pointerId !== pointerId) return;
    dock.classList.remove("is-dragging");
    if (dock.hasPointerCapture(pointerId)) dock.releasePointerCapture(pointerId);
    pointerId = null;

    if (Math.abs(dragX) >= 10) {
      const indicatorCenter = dragLeft + indicator.offsetWidth / 2;
      const targetIndex = links.reduce((closestIndex, link, index) => {
        const linkCenter = link.offsetLeft + link.offsetWidth / 2;
        const closestCenter = links[closestIndex].offsetLeft + links[closestIndex].offsetWidth / 2;
        return Math.abs(linkCenter - indicatorCenter) < Math.abs(closestCenter - indicatorCenter)
          ? index
          : closestIndex;
      }, 0);

      suppressPointerClick = true;
      window.setTimeout(() => { suppressPointerClick = false; }, 350);

      if (targetIndex === activeIndex) {
        positionIndicator();
        return;
      }

      navigateTo(targetIndex);
    } else {
      positionIndicator();
    }
  };

  const cancelDrag = (event) => {
    if (event.pointerId !== pointerId) return;
    dock.classList.remove("is-dragging");
    if (dock.hasPointerCapture(pointerId)) dock.releasePointerCapture(pointerId);
    pointerId = null;
    positionIndicator();
  };

  dock.addEventListener("pointerup", finishDrag);
  dock.addEventListener("pointercancel", cancelDrag);
  window.addEventListener("resize", () => positionIndicator(false));
  window.addEventListener("pageshow", () => positionIndicator(false));
});
