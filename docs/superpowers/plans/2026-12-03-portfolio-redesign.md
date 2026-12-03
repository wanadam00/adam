# Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild `index.html` as a heavily animated, recruiter-focused portfolio using resume content.

**Architecture:** Static page. Markup in `index.html`, styles in `css/portfolio.css`, behaviour in
`js/portfolio.js`. GSAP 3 + ScrollTrigger + Lenis loaded from jsDelivr. Every animation is
progressive enhancement: content is visible without JS and under `prefers-reduced-motion`.

**Tech Stack:** HTML, CSS, vanilla JS, GSAP 3.12, ScrollTrigger, Lenis 1.x, Font Awesome 6.4.

**Spec:** `docs/superpowers/specs/2026-12-03-portfolio-redesign-design.md`

## Global Constraints
- No build step; must work when served from `/adam/` (GitHub Pages) and from Laragon.
- Copy only from resume / existing site. No phone, no street address.
- Current role text exactly: "Senior Executive Software Developer" at "Netsmart Sdn. Bhd.", "March 2026 – Present".
- Contact form action stays `https://formsubmit.co/wanadam16@gmail.com` with `_honey`, `_captcha`, `_subject`.
- Case-study links unchanged: mprc.html, smbp.html, imf-integration.html, syaliarisa.html, ecommerce.html, opih.html, training.html.
- Mobile dock (`css/mobile-nav.css`, `js/mobile-nav.js`) kept and working.

## Review Focus
1. Reduced motion → all content visible, no pinned/scrubbed sections.
2. CDN blocked / JS error → content still visible (reveal classes only hide after JS adds `.js` to `<html>`).
3. Narrow 375px viewport → no horizontal overflow.
4. Anchor nav with Lenis → in-page links land on the section, not under the fixed nav.
5. Console must be free of errors on load and after full scroll.

---

### Task 1: Verification harness
**Files:** Create (scratchpad, not repo): `check.mjs`
- [ ] Install `playwright-core` in scratchpad; script launches Edge (`channel: 'msedge'`) against `file:///…/index.html`
  at 1440px and 375px, scrolls to bottom, and asserts:
  - zero `console.error` / `pageerror`
  - `document.documentElement.scrollWidth <= innerWidth` (no h-overflow)
  - selectors exist: `#home h1`, `#about`, `#experience .tl-item` (≥3), `#work .feature` (=3), `#work .mini` (=4), `#contact form[action*="formsubmit"]`
  - text "Senior Executive Software Developer" present; text "013" (phone) absent
  - with `reducedMotion: 'reduce'`: every `.reveal` has computed opacity 1
  - screenshots saved to scratchpad
- [ ] Run against current index.html → Expected: FAIL (selectors missing).

### Task 2: Markup + styles
**Files:** Rewrite `index.html`; Create `css/portfolio.css`
- [ ] Sections: preloader, nav (desktop pill + existing mobile dock), `#home` hero (split-text name, rotating role,
  terminal card), stat strip (`[data-count]`), `#about` (bio + education), `#experience` (timeline `.tl-item`),
  stack marquee, `#work` (3 `.feature` + 4 `.mini`), `#contact`, footer.
- [ ] `.reveal` hidden only under `html.js:not(.reduced)`.

### Task 3: Animation
**Files:** Create `js/portfolio.js`
- [ ] Preloader counter → hero timeline (chars rise, role rotator, terminal typing).
- [ ] Lenis smooth scroll wired to ScrollTrigger; anchor links via `lenis.scrollTo(target, {offset:-80})`.
- [ ] Scroll progress bar, cursor glow + magnetic buttons (pointer: fine only), count-up stats,
  timeline line scrubbed by scroll, batch reveals, tilt on `.feature` frames, parallax screenshots.
- [ ] Active nav link by section. Skip all of it when reduced motion.
- [ ] Run `check.mjs` → Expected: PASS. Review screenshots.
- [ ] Commit.
