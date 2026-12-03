# Portfolio Redesign — Design

## Intent
Redesign the homepage (`index.html`) so a recruiter skimming for ~30 seconds sees a
senior, polished software developer: name, current role, stack, best projects, contact.
Heavy, engineered animation is a goal ("full of animation"), but it must stay smooth and
never hide content.

## Goals
- Lead with the current role: Senior Executive Software Developer at Netsmart Sdn. Bhd.
- Content sourced from the resume (LatestResume_01_WanMohamadAdam.pdf).
- Feature the three strongest projects; compact grid for the rest.
- Rich motion: preloader, split-text hero, typing terminal, cursor glow, magnetic buttons,
  counters, scroll-drawn timeline, marquee, 3D tilt cards, scroll progress bar.
- Keep working contact form (formsubmit.co) and links to the existing case-study pages.

## Non-goals
- Redesigning the 8 case-study pages (follow-up).
- Build tooling / framework migration.

## Anti-goals
- Inflated claims; anything not in the resume or existing site.
- Phone number or home address on the public site.
- Motion that blocks reading or breaks with `prefers-reduced-motion`.

## Approaches
1. **Static HTML + GSAP/ScrollTrigger + Lenis from CDN** — chosen. No build step, works on
   Laragon and GitHub Pages (wanadam00.github.io/adam), best-in-class scroll animation.
2. Next.js/React rebuild — rejected: build pipeline and hosting change for no recruiter-visible gain.
3. Patch the current Tailwind-CDN page — rejected: leftover overlay markup, console errors, and
   the Tailwind play CDN isn't meant for production.

User handed over the "how"; the choice above is Claude's call.

## Decisions
- Hand-written CSS (`css/portfolio.css`) and JS (`js/portfolio.js`); Tailwind CDN dropped from index.
- Fonts: Space Grotesk (display), Inter (body), JetBrains Mono (code accents).
- Dark theme, sky/cyan accent consistent with existing case pages.
- Featured order: MPRC (production procurement, national agency) → SMBP (national scouts
  system, SenangPay, AWS) → IMF Data Integration (React, API, data viz).
- Other projects: Syaliarisa CMS, Sport Shop, Opih HRMS, Training Management System.
- Stock photos replaced by code-built visuals (terminal, animated grid); real project
  screenshots kept, shown in browser-window frames.
- Experience timeline: Netsmart (2026–now) → Invenico Asia (2025) → MZR Global intern (2024–25),
  plus freelance (IMF / GCSG Grosvenor, company CMS).
- Contact: email, LinkedIn, GitHub only.

## Left to the builder
Exact easing/timings, section copy tightening, responsive breakpoints.
