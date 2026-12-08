/* Wan Adam — portfolio interactions & motion */
(() => {
  "use strict";

  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const motion = root.classList.contains("motion") && hasGsap;

  const isHome = !!$(".hero__title");

  if (!motion) root.classList.remove("motion", "is-loading");

  /* ------------------------------------------------------------------
     Always-on (no animation library needed)
  ------------------------------------------------------------------ */

  // Active nav link by section (desktop pill + mobile dock both use .nav-link)
  const navLinks = $$(".nav-link");
  const sections = $$("main section[id]");
  const setActive = () => {
    if (!isHome) return; // case pages keep their static "Work" highlight
    const y = window.scrollY + window.innerHeight * 0.35;
    let current = "home";
    sections.forEach((s) => { if (s.offsetTop <= y) current = s.id; });
    if (current === "stats") current = "home";
    navLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === `#${current}`));
  };

  // Transmittal number on the contact form: today's month + day
  const tn = $("[data-transmittal]");
  if (tn) { const d = new Date(); tn.textContent = String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0"); }

  // Profile card: click / tap (or the flip buttons) turns it over
  const card = $(".idcard");
  if (card) {
    const front = $(".idcard__face--front", card);
    const back = $(".idcard__face--back", card);
    const flip = () => {
      const flipped = card.classList.toggle("is-flipped");
      front.inert = flipped;
      back.inert = !flipped;
      // Keep keyboard focus on the visible side
      if (card.contains(document.activeElement)) $(".idcard__flip", flipped ? back : front).focus({ preventScroll: true });
    };
    card.addEventListener("click", (e) => { if (!e.target.closest("a")) flip(); });
    // A small "peek" the first time the card comes into view hints that it flips
    if (root.classList.contains("motion") && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        setTimeout(() => {
          if (card.classList.contains("is-flipped")) return;
          card.classList.add("peek");
          card.addEventListener("animationend", () => card.classList.remove("peek"), { once: true });
        }, 900);
      }, { threshold: 0.6 });
      io.observe(card);
    }
  }

  // Copy email
  $$("[data-copy]").forEach((btn) => {
    const state = $(".contact-card__state", btn);
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(text);
        if (state) state.textContent = "Copied ✓";
      } catch {
        window.location.href = `mailto:${text}`;
        return;
      }
      setTimeout(() => { if (state) state.textContent = ""; }, 2000);
    });
  });

  // Spotlight on cards
  if (finePointer) {
    $$(".tl-item__card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    });
  }

  // Terminal content
  const terminalLines = [
    { cmd: "whoami" },
    { out: '<span class="c">Wan Mohamad Adam</span> <span class="d">—</span> Senior Executive Software Developer' },
    { cmd: "cat stack.txt" },
    { out: "Laravel · Livewire · Inertia · Vue · React · MySQL · AWS" },
    { cmd: "git log --oneline -3" },
    { out: '<span class="d">a1f3c9e</span> ISO/IEC 27001 MR <span class="d">@ Netsmart</span>' },
    { out: '<span class="d">7be21d0</span> fix(mprc): procurement <span class="d">@ Invenico</span>' },
    { out: '<span class="d">3c90a4f</span> feat(opih): HRMS portal <span class="d">@ MZR</span>' },
  ];
  const terminal = $("[data-terminal]");
  const prompt = '<span class="p">➜</span> <span class="c">~</span> ';
  const renderTerminalInstant = () => {
    if (!terminal) return;
    terminal.innerHTML = terminalLines.map((l) => (l.cmd ? prompt + l.cmd : l.out)).join("\n") + "\n" + prompt;
  };
  const typeTerminal = async () => {
    if (!terminal) return;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    let html = "";
    for (const line of terminalLines) {
      if (line.cmd) {
        html += prompt;
        for (const ch of line.cmd) {
          html += ch;
          terminal.innerHTML = html;
          await wait(45 + Math.random() * 55);
        }
        await wait(260);
      } else {
        html += line.out;
        terminal.innerHTML = html;
        await wait(140);
      }
      html += "\n";
    }
    terminal.innerHTML = html + prompt;
  };

  // Role rotator
  const startRotator = () => {
    const words = $$(".rotator__word");
    if (words.length < 2) return;
    let i = 0;
    setInterval(() => {
      const prev = words[i];
      i = (i + 1) % words.length;
      prev.classList.remove("is-active");
      prev.classList.add("is-leaving");
      words[i].classList.remove("is-leaving");
      words[i].classList.add("is-active");
      setTimeout(() => prev.classList.remove("is-leaving"), 600);
    }, 3000);
  };

  // HR mockup wireframe: cycle through modules (sidebar, title, module chips, chart heights)
  const startHrWire = () => {
    const navs = $$(".hr-wire__nav");
    const title = $("[data-hr-title]");
    const chips = $$(".modules li");
    const bars = $$(".hr-wire__chart i");
    if (navs.length < 2 || !title) return;
    let i = 0;
    const show = (n) => {
      navs.forEach((el, k) => el.classList.toggle("is-active", k === n));
      chips.forEach((el, k) => el.classList.toggle("is-active", k === n));
      title.textContent = navs[n].dataset.module;
      bars.forEach((b) => b.style.setProperty("--h", `${25 + Math.round(Math.random() * 70)}%`));
    };
    show(0);
    setInterval(() => { i = (i + 1) % navs.length; show(i); }, 2600);
  };

  // Reveal a batch of elements. After a long jump (e.g. tapping a nav link) the batch can hold
  // dozens of elements: ones already scrolled past appear instantly, and the visible ones share
  // a stagger capped at 0.6s so the section you land on never waits.
  const revealBatch = (gsap, els, vars) => {
    const passed = els.filter((e) => e.getBoundingClientRect().bottom <= 0);
    const rest = els.filter((e) => !passed.includes(e));
    if (passed.length) gsap.set(passed, { opacity: 1, x: 0, y: 0, scale: 1, rotation: 0, overwrite: true });
    if (rest.length) gsap.to(rest, { opacity: 1, stagger: Math.min(0.09, 0.6 / rest.length), overwrite: true, ...vars });
  };

  /* ------------------------------------------------------------------
     Gentle mode (device has "Reduce Motion" on, e.g. iPhone setting):
     opacity fades, counters, scroll-linked timeline, typing and text
     swaps — but nothing slides, tilts, zooms or parallaxes.
  ------------------------------------------------------------------ */
  const gentle = root.classList.contains("gentle") && hasGsap;
  if (!gentle) root.classList.remove("gentle");
  if (gentle) {
    window.__portfolioReady = true;
    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);
    if (!isHome) {
      $$(".project-content > div, .project-content .space-y-8 > div, .project-content .grid > div, .next-case")
        .forEach((el) => el.classList.add("reveal"));
    }
    gsap.to(".hero-in, .hero__title", { opacity: 1, duration: 1, stagger: 0.12, ease: "power1.out" });
    ScrollTrigger.batch(".reveal", {
      start: "top 92%", once: true,
      onEnter: (els) => revealBatch(gsap, els, { duration: 0.8, ease: "power1.out" }),
    });
    $$("[data-count]").forEach((el) => {
      const end = Number(el.dataset.count);
      const o = { v: 0 };
      el.textContent = "0";
      ScrollTrigger.create({
        trigger: el, start: "top 92%", once: true,
        onEnter: () => gsap.to(o, { v: end, duration: end > 100 ? 2 : 1.4, ease: "power1.out", onUpdate: () => { el.textContent = Math.round(o.v); } }),
      });
    });
    if ($(".timeline")) {
      gsap.to(".timeline__fill", { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".timeline", start: "top 65%", end: "bottom 65%", scrub: true } });
    }
    typeTerminal();
    startRotator();
    startHrWire();
    setActive();
    window.addEventListener("scroll", setActive, { passive: true });
    window.addEventListener("load", () => ScrollTrigger.refresh());
    return;
  }

  if (!motion) {
    renderTerminalInstant();
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) startHrWire();
    setActive();
    window.addEventListener("scroll", setActive, { passive: true });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) startRotator();
    return;
  }

  /* ------------------------------------------------------------------
     Motion (GSAP + ScrollTrigger + Lenis)
  ------------------------------------------------------------------ */
  window.__portfolioReady = true;
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: "power3.out" });
  if (!isHome) prepareCase();

  // Smooth scroll
  let lenis = null;
  if (typeof window.Lenis === "function") {
    lenis = new window.Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }

  // Anchor links
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (!id || id === "#") return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      const offset = id === "#home" ? 0 : (window.innerWidth >= 768 ? -88 : -16);
      if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
      else window.scrollTo({ top: target.offsetTop + offset, behavior: "smooth" });
      history.replaceState(null, "", id);
    });
  });

  // Scroll progress + active link (top nav stays fixed in view)
  const progress = $(".scroll-progress span");
  // Drafting ruler (desktop): marker follows scroll %, label shows the current sheet
  const rulerMarker = $(".ruler__marker");
  const rulerPct = $(".ruler__pct");
  const rulerSheet = $(".ruler__sheet");
  const sheets = $$("[data-sheet]");
  let lastSheet = "";
  const updateRuler = (ratio) => {
    if (!rulerMarker || !rulerMarker.offsetParent) return;
    rulerMarker.style.setProperty("--ruler-y", `${Math.round(ratio * (window.innerHeight - 24)) + 12}px`);
    rulerPct.textContent = String(Math.round(ratio * 100)).padStart(3, "0");
    rulerMarker.classList.toggle("is-low", ratio > 0.55);
    const probe = window.scrollY + window.innerHeight * 0.4;
    let name = sheets[0]?.dataset.sheet || "";
    sheets.forEach((s) => { if (s.offsetTop <= probe) name = s.dataset.sheet; });
    if (name !== lastSheet) { lastSheet = name; rulerSheet.textContent = name; }
  };

  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, y / max) : 0;
    if (progress) progress.style.transform = `scaleX(${ratio})`;
    updateRuler(ratio);
    setActive();
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  if (finePointer) {
    // Custom cursor: a blinking code caret that follows instantly; on links
    // it becomes a </> tag, on labelled targets a <Label /> tag (trails behind)
    const cursor = $(".cursor");
    const dot = $(".cursor-dot");
    const label = $(".cursor__label");
    if (cursor && dot) {
      root.classList.add("has-cursor");
      const cx = gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3" });
      const cy = gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3" });
      const dx = gsap.quickTo(dot, "x", { duration: 0.08, ease: "power3" });
      const dy = gsap.quickTo(dot, "y", { duration: 0.08, ease: "power3" });
      const setVisible = (on) => {
        cursor.classList.toggle("is-visible", on);
        dot.classList.toggle("is-visible", on);
      };

      let idleTimer;
      window.addEventListener("pointermove", (e) => {
        setVisible(true);
        cx(e.clientX); cy(e.clientY); dx(e.clientX); dy(e.clientY);
        // caret stays solid while moving, blinks again once the mouse rests
        dot.classList.add("is-moving");
        clearTimeout(idleTimer);
        idleTimer = setTimeout(() => dot.classList.remove("is-moving"), 450);
      }, { passive: true });
      document.documentElement.addEventListener("pointerleave", () => setVisible(false));
      window.addEventListener("pointerdown", () => cursor.classList.add("is-down"));
      window.addEventListener("pointerup", () => cursor.classList.remove("is-down"));

      const setState = (target) => {
        const text = target?.closest("input, textarea, select");
        const view = target?.closest("[data-cursor='view']");
        const hover = target?.closest("a, button, [data-cursor-label], label");
        const labelled = target?.closest("[data-cursor-label]");
        cursor.classList.toggle("is-text", !!text);
        dot.classList.toggle("is-text", !!text);
        cursor.classList.toggle("is-view", !!view);
        cursor.classList.toggle("is-hover", !!hover && !view && !text);
        dot.classList.toggle("is-hover", !!(hover || view) && !text);
        const l = labelled?.dataset.cursorLabel || "";
        cursor.classList.toggle("has-label", !!l && !text);
        if (l && label.textContent !== l && !label.dataset.locked) label.textContent = l;
      };
      document.addEventListener("pointerover", (e) => setState(e.target));

      // "copy()" → "copied ✓" feedback
      $$("[data-copy]").forEach((btn) => btn.addEventListener("click", () => {
        label.textContent = "Copied!";
        label.dataset.locked = "1";
        setTimeout(() => { delete label.dataset.locked; label.textContent = btn.dataset.cursorLabel || ""; }, 1600);
      }));
    }

    // Magnetic buttons
    $$(".magnetic").forEach((el) => {
      const mx = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3" });
      const my = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3" });
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - (r.left + r.width / 2)) * 0.3);
        my((e.clientY - (r.top + r.height / 2)) * 0.4);
      });
      el.addEventListener("pointerleave", () => gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.35)" }));
    });

    // 3D tilt
    $$(".tilt").forEach((el) => {
      const target = el;
      const rx = gsap.quickTo(target, "rotationX", { duration: 0.6, ease: "power3" });
      const ry = gsap.quickTo(target, "rotationY", { duration: 0.6, ease: "power3" });
      gsap.set(target, { transformPerspective: 1200 });
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        ry(px * 8);
        rx(-py * 8);
      });
      el.addEventListener("pointerleave", () => { rx(0); ry(0); });
    });
  }

  // Split hero title into characters
  $$(".hero__title .split").forEach((el) => {
    const text = el.textContent;
    el.textContent = "";
    el.setAttribute("aria-hidden", "true");
    text.split(" ").forEach((word, wi) => {
      if (wi > 0) el.appendChild(document.createTextNode(" "));
      const w = document.createElement("span");
      w.className = "word";
      [...word].forEach((ch) => {
        const s = document.createElement("span");
        s.className = "char";
        s.textContent = ch;
        w.appendChild(s);
      });
      el.appendChild(w);
    });
  });

  // Hero particle network
  const initCanvas = () => {
    const canvas = $(".hero__canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const hero = canvas.parentElement; // .hero on home, .project-hero on case pages
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w, h, pts = [], running = true;
    const mouse = { x: -9999, y: -9999 };
    const resize = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(90, Math.floor((w * h) / 16000));
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
      }));
    };
    const draw = () => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        const dxm = p.x - mouse.x, dym = p.y - mouse.y, dm = Math.hypot(dxm, dym);
        if (dm < 140) { p.x += dxm / dm * 0.8; p.y += dym / dm * 0.8; }
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 130) {
            ctx.strokeStyle = `rgba(56,189,248,${0.16 * (1 - d / 130)})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        ctx.fillStyle = "rgba(148,197,255,0.55)";
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.3, 0, Math.PI * 2); ctx.fill();
      }
      requestAnimationFrame(draw);
    };
    resize();
    window.addEventListener("resize", resize);
    hero.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
    ScrollTrigger.create({
      trigger: hero, start: "top bottom", end: "bottom top",
      onToggle: (self) => { running = self.isActive; if (running) requestAnimationFrame(draw); },
    });
    draw();
  };

  // Hero entrance
  const playHero = () => {
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.from(".hero__title .char", { yPercent: 115, rotate: 8, duration: 1.2, stagger: 0.035 })
      .to(".hero-in", { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, 0.35)
      .to(".dim__line", { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut" }, 0.6)
      .from(".callout", { x: 40, duration: 1, stagger: 0.12 }, 0.9)
      .add(() => { typeTerminal(); startRotator(); }, 0.9);

    // Parallax out on scroll
    gsap.to(".hero__copy", { yPercent: -18, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".callouts, .hero > .titleblock", { yPercent: -30, opacity: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "60% top", scrub: true } });
  };

  // Preloader
  const runPreloader = () => new Promise((resolve) => {
    const pre = $(".preloader");
    const count = $("[data-preload-count]");
    if (!pre) { root.classList.remove("is-loading"); resolve(); return; }
    const o = { v: 0 };
    gsap.timeline({ onComplete: resolve })
      .to(o, { v: 100, duration: 1.3, ease: "power2.inOut", onUpdate: () => { count.textContent = Math.round(o.v); } })
      .to(".preloader__bar span", { width: "100%", duration: 1.3, ease: "power2.inOut" }, 0)
      .to(".preloader__label, .preloader__bar, .preloader__sub", { y: -30, opacity: 0, duration: 0.4, stagger: 0.05, ease: "power2.in" })
      .to(pre, { yPercent: -100, duration: 0.8, ease: "expo.inOut" }, "-=0.1")
      .add(() => { root.classList.remove("is-loading"); pre.remove(); });
  });

  // Scroll-driven reveals
  const initScroll = () => {
    ScrollTrigger.batch(".reveal", {
      start: "top 92%",
      once: true,
      onEnter: (els) => revealBatch(gsap, els, { y: 0, duration: 1 }),
    });

    // Count-up stats
    $$("[data-count]").forEach((el) => {
      const end = Number(el.dataset.count);
      const o = { v: 0 };
      el.textContent = "0";
      ScrollTrigger.create({
        trigger: el, start: "top 92%", once: true,
        onEnter: () => gsap.to(o, { v: end, duration: end > 100 ? 2.2 : 1.6, ease: "power2.out", onUpdate: () => { el.textContent = Math.round(o.v); } }),
      });
    });

    // Timeline rail fill + dot activation
    const tl = $(".timeline");
    if (tl) {
      gsap.to(".timeline__fill", { scaleY: 1, ease: "none", scrollTrigger: { trigger: tl, start: "top 65%", end: "bottom 65%", scrub: 0.6 } });
      $$(".tl-item__dot").forEach((dot) => {
        gsap.fromTo(dot, { scale: 0.6, backgroundColor: "#061224" }, {
          scale: 1.15, backgroundColor: "#67e8f9", duration: 0.5, ease: "back.out(3)",
          scrollTrigger: { trigger: dot, start: "top 65%", toggleActions: "play none none reverse" },
        });
      });
    }

    // Feature media: clip reveal + 3D straighten + inner parallax
    $$(".feature").forEach((f) => {
      const media = $(".feature__media", f);
      const browser = $(".browser", f);
      const img = $(".browser__screen img", f);
      gsap.fromTo(media, { clipPath: "inset(12% 12% 12% 12%)", opacity: 0.3 }, {
        clipPath: "inset(0% 0% 0% 0%)", opacity: 1, ease: "none",
        scrollTrigger: { trigger: f, start: "top 90%", end: "top 35%", scrub: 0.8 },
      });
      gsap.fromTo(browser, { rotationX: 14, y: 60 }, {
        rotationX: 0, y: 0, ease: "none", transformPerspective: 1200,
        scrollTrigger: { trigger: f, start: "top 95%", end: "top 30%", scrub: 0.8 },
      });
      gsap.fromTo(img, { yPercent: 0 }, {
        yPercent: -14, ease: "none",
        scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: true },
      });
    });

    // Big feature numbers drift
    $$(".feature__index").forEach((n) => {
      gsap.fromTo(n, { y: 50 }, { y: -30, ease: "none", scrollTrigger: { trigger: n, start: "top bottom", end: "bottom top", scrub: true } });
    });

    if (!isHome) return;

    // Sheet numbers drift against the scroll (outlined "02", "03", …)
    $$(".sheet-head__no").forEach((n) => {
      gsap.fromTo(n, { y: 30 }, { y: -30, ease: "none", scrollTrigger: { trigger: n, start: "top bottom", end: "bottom top", scrub: true } });
    });

    // Personnel ID card swings into place
    if ($(".idcard")) {
      gsap.fromTo(".idcard", { rotationY: -28, rotationX: 8, transformPerspective: 1400 }, {
        rotationY: 0, rotationX: 0, ease: "none",
        scrollTrigger: { trigger: ".about", start: "top 85%", end: "center center", scrub: 0.8 },
      });
    }

    // Spec rows: dotted leaders draw across
    $$(".spec").forEach((row) => {
      gsap.fromTo(row, { "--lead": 0 }, { "--lead": 1, duration: 1.2, ease: "power2.out", scrollTrigger: { trigger: row, start: "top 92%", once: true } });
    });

    // Contact title tracking tightens as it arrives
    gsap.fromTo(".contact__title", { letterSpacing: "0.06em" }, {
      letterSpacing: "-0.015em", ease: "none",
      scrollTrigger: { trigger: ".contact__title", start: "top 95%", end: "top 45%", scrub: true },
    });
  };

  // Case-study pages, step 1 (runs before cursor/magnetic/tilt setup): inject hero
  // background layers, split the title into characters, and tag interactive elements.
  function prepareCase() {
    const hero = $(".project-hero");
    if (hero) {
      hero.insertAdjacentHTML("afterbegin", '<div class="frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div>');
    }
    const h1 = $(".project-hero h1");
    if (h1) {
      const text = h1.textContent.trim().replace(/\s+/g, " ");
      h1.setAttribute("aria-label", text);
      h1.textContent = "";
      text.split(" ").forEach((word, wi) => {
        if (wi > 0) h1.appendChild(document.createTextNode(" "));
        const w = document.createElement("span");
        w.className = "word";
        w.setAttribute("aria-hidden", "true");
        [...word].forEach((ch) => {
          const c = document.createElement("span");
          c.className = "char";
          c.textContent = ch;
          w.appendChild(c);
        });
        h1.appendChild(w);
      });
    }
    const live = $(".project-hero .mt-8 a");
    if (live) { live.classList.add("magnetic"); live.dataset.cursorLabel = "Visit site"; }
    const shot = $(".project-shot");
    if (shot && shot.parentElement) shot.parentElement.classList.add("tilt");
  }

  // Case-study pages, step 2: scroll-driven choreography
  const initCase = () => {
    $$(".project-content > div, .next-case").forEach((el) => el.classList.add("reveal"));

    // Screenshot: 3D straighten on approach + image drifting inside its frame
    const shot = $(".project-shot");
    if (shot) {
      gsap.fromTo(shot, { rotationX: 16, y: 70, scale: 0.94, transformPerspective: 1400 }, {
        rotationX: 0, y: 0, scale: 1, ease: "none",
        scrollTrigger: { trigger: shot, start: "top bottom", end: "top 20%", scrub: 0.8 },
      });
      const img = $("img", shot);
      if (img) {
        gsap.fromTo(img, { scale: 1.12, yPercent: -5 }, {
          yPercent: 5, ease: "none",
          scrollTrigger: { trigger: shot, start: "top bottom", end: "bottom top", scrub: true },
        });
      }
    }

    // Hero content drifts up and fades as you scroll past it
    gsap.to(".project-hero > .container", {
      yPercent: -14, opacity: 0.25, ease: "none",
      scrollTrigger: { trigger: ".project-hero", start: "top top", end: "bottom top", scrub: true },
    });

    // Section headings: wipe in from the left, marker pops
    $$(".project-content h2").forEach((h2) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: h2, start: "top 88%", once: true } });
      tl.fromTo(h2, { clipPath: "inset(0 100% 0 0)", x: -24 }, { clipPath: "inset(0 0% 0 0)", x: 0, duration: 1.1, ease: "expo.out", clearProps: "clipPath" });
      const dot = h2.querySelector("span");
      if (dot) tl.from(dot, { scale: 0, rotation: -180, duration: 0.7, ease: "back.out(3)" }, 0.15);
    });

    // Overview paragraph lights up word by word with scroll
    const overview = $(".project-content > div:first-child p");
    if (overview) {
      const words = [];
      [...overview.childNodes].forEach((node) => {
        if (node.nodeType === 3) {
          const frag = document.createDocumentFragment();
          node.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const s = document.createElement("span");
            s.textContent = part;
            words.push(s);
            frag.appendChild(s);
          });
          node.replaceWith(frag);
        } else if (node.nodeType === 1) words.push(node);
      });
      gsap.fromTo(words, { opacity: 0.18 }, {
        opacity: 1, stagger: 0.08, ease: "none",
        scrollTrigger: { trigger: overview, start: "top 82%", end: "bottom 50%", scrub: true },
      });
    }

    // Feature rows slide in alternately from left and right
    const rows = $$(".project-content .space-y-8 > div");
    rows.forEach((row, i) => gsap.set(row, { opacity: 0, x: i % 2 ? 60 : -60 }));
    ScrollTrigger.batch(rows, { start: "top 90%", once: true, onEnter: (els) => revealBatch(gsap, els, { x: 0, duration: 1, ease: "expo.out" }) });

    // Tech tiles pop in, icons spin into place
    const tiles = $$(".project-content .grid > div");
    gsap.set(tiles, { opacity: 0, scale: 0.8, y: 30 });
    ScrollTrigger.batch(tiles, { start: "top 92%", once: true, onEnter: (els) => revealBatch(gsap, els, { y: 0, scale: 1, duration: 0.8, ease: "back.out(1.8)" }) });
    const icons = $$(".project-content .grid > div i");
    gsap.set(icons, { rotation: -120, scale: 0.4 });
    ScrollTrigger.batch(icons, { start: "top 92%", once: true, onEnter: (els) => revealBatch(gsap, els, { rotation: 0, scale: 1, duration: 1, ease: "elastic.out(1, 0.5)" }) });

    // Next case study: title rises, glow follows the pointer
    const next = $(".next-case");
    if (next) {
      gsap.from(next.querySelectorAll("small, strong"), {
        y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: "expo.out",
        scrollTrigger: { trigger: next, start: "top 90%", once: true },
      });
      // The arrow also has a CSS hover transform: hand control back to CSS when done
      gsap.from(".next-case__arrow", {
        scale: 0.4, opacity: 0, duration: 0.8, delay: 0.25, ease: "back.out(2)", clearProps: "transform,opacity",
        scrollTrigger: { trigger: next, start: "top 90%", once: true },
      });
      if (finePointer) {
        next.addEventListener("pointermove", (e) => {
          const r = next.getBoundingClientRect();
          next.style.setProperty("--mx", `${e.clientX - r.left}px`);
          next.style.setProperty("--my", `${e.clientY - r.top}px`);
        });
      }
    }
  };

  const playCaseIntro = () => {
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.from(".project-hero nav[aria-label='Breadcrumb']", { opacity: 0, y: -16, duration: 0.8 })
      .from(".project-hero h1 .char", { yPercent: 120, opacity: 0, rotate: 10, duration: 1, stagger: 0.018 }, 0.1)
      .from(".project-hero h1 + p", { opacity: 0, y: 24, duration: 1 }, 0.45)
      .from(".project-hero .flex-wrap > *", { opacity: 0, scale: 0.6, y: 16, duration: 0.7, stagger: 0.06, ease: "back.out(2.2)" }, 0.6)
      .from(".project-hero .mt-8", { opacity: 0, y: 20, duration: 0.8 }, 0.8);
  };

  initCanvas();
  if (isHome) startHrWire();
  else initCase();
  initScroll();
  onScroll();
  window.addEventListener("load", () => ScrollTrigger.refresh());

  runPreloader().then(() => {
    if (lenis) lenis.start();
    if (isHome) playHero();
    else playCaseIntro();
  });
})();
