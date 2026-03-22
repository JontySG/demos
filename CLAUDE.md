# CLAUDE.md — 3D Animated Product Demo
**Build type:** Scroll-driven animated landing page (demo)
**Operator:** Jonty Cheshire (ONEVENT.design)

---

## 1. PROJECT OVERVIEW

```
Build type:         Demo — client-facing proof of concept, not production
Output:             Single HTML file + css/ + js/ + frames/
Primary goal:       Visual impact — demonstrate 3D product animation in a scroll-driven experience
Primary conversion: WhatsApp enquiry or contact form (placeholder for demo)
Target industries:  F&B, electronics, lifestyle, consumer products — any physical product
Stack:              Vanilla HTML/CSS/JS + CDN libraries (no bundler, no framework)
Deployment:         Vercel (free tier) — rapid deploy per client demo
```

### What this build is NOT
```
NOT: A production website (no SEO, no schema, no canonical tags)
NOT: A React or Next.js build — vanilla only
NOT: A brochureware site — the 3D animation IS the product
NOT: A multi-page site — single scrolling experience only
```

---

## 2. TECH STACK

```
Framework:      Vanilla HTML/CSS/JS — no bundler, no framework
Animation:      GSAP 3 + ScrollTrigger + Lenis smooth scroll (all CDN)
Canvas:         HTML5 canvas — frame-by-frame video playback tied to scroll
Video tool:     FFmpeg at C:\ffmpeg\bin\ — pre-installed, do NOT reinstall
Fonts:          Google Fonts CDN (demo builds only)
Deployment:     Vercel
```

### CDN scripts (end of body, this exact order)
```html
<script src="https://cdn.jsdelivr.net/npm/lenis@1/dist/lenis.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3/dist/ScrollTrigger.min.js"></script>
<script src="js/app.js"></script>
```

### File structure

**Single demo (flat):**
```
project-root/
  index.html
  css/style.css
  js/app.js
  frames/frame_0001.webp ...
  img/
```

**Multi-demo repo (one repo, multiple clients):**
```
project-root/
  scale/
    index.html
    css/style.css
    js/app.js
    frames/
    img/
  bottle/
    index.html
    ...
```

Use the multi-demo structure when building more than one demo in the same repo. Each demo is self-contained in its own named subdirectory.

---

## 3. SKILL ROUTING

| Task | Skill |
|------|-------|
| Video extraction + scroll architecture | `video-to-website` — invoke first |
| Visual design + CSS styling | `frontend-design` — invoke for all styling |
| DO NOT invoke | `taste-skill` — React/Tailwind stack, conflicts with vanilla build |

Always invoke `video-to-website` before writing any code. Always invoke `frontend-design` before writing any CSS.

---

## 4. DESIGN DIRECTION

### Aesthetic target
Premium editorial. The 3D product is the hero — everything else supports it. Typography is large, confident, and architectural. No decorative clutter.

### Forbidden
```
NOT: Glassmorphism cards or frosted glass containers around text
NOT: backdrop-filter: blur — ever
NOT: Purple/blue gradient colour schemes
NOT: Centered text layouts (except hero headline and stats with dark overlay)
NOT: Generic card grids
NOT: Emoji in any form
NOT: Identical animation types on consecutive sections
```

### Typography scale
- Hero heading: 12rem+, weight 700-800, tight line-height (0.9)
- Section headings: 4rem+, weight 600-700
- Marquee text: 10-15vw, uppercase, letterspaced
- Section labels: 0.9-1rem, uppercase, letterspaced — format "001 / Section Name"

---

## 5. VIDEO BEHAVIOUR

### Default (REVERSE_ON_EXIT = false)
Frames play forward as user scrolls. Animation completes at ~55% scroll progress and holds on final frame through the remainder of the scroll experience.

### Reverse mode (REVERSE_ON_EXIT = true)
Frames play forward to midpoint scroll, then reverse back to frame 0 by end of scroll. Use when the product should reassemble or return to its original state — e.g. an explosion that reverses into a complete product at the CTA.

**Specify in the brief which mode to use.** Default is false unless instructed otherwise.

### Frame speed
- Default: `FRAME_SPEED = 2.0`
- Range: 1.8-2.2
- If `REVERSE_ON_EXIT = true`: use 1000vh+ scroll height for comfortable pacing

---

## 6. CONTENT STRUCTURE

Every demo follows this scroll sequence. Percentages refer to **page scroll %** (0–100% of total page height including hero). The scroll container starts after the 100vh hero — this creates an ~8% offset between page % and container %. Use the debug overlay to verify exact positions during build.

| Section | Page scroll % | Notes |
|---------|--------------|-------|
| Hero (standalone) | 0-20% | 100vh, solid bg, word-split heading, circle-wipe into canvas |
| Feature 1 | 20-35% | align-left, slide-left animation |
| Feature 2 | 35-50% | align-right, slide-right animation |
| Feature 3 | 50-60% | align-left, scale-up or rotate-in animation |
| Stats | 60-75% | **Conditional — only include when client supplies real numeric data.** Dark overlay, stagger-up, counters animate from 0. Omit entirely if no real figures available. |
| CTA | 75-100% | centered, data-persist="true", fade-up animation |

Marquee text: at least one horizontal oversized text element tied to scroll speed. See Section 7 for two-marquee pattern.

Content (brand name, product name, features, stats, CTA copy) is provided in the brief or generated from sensible creative defaults if not supplied. Do not fabricate statistics — use placeholders if real figures are not provided.

---

## 7. CONTENT PLACEHOLDERS

```
Missing brand name:    [BRAND NAME]
Missing product name:  [PRODUCT NAME]
Missing stat:          [STAT — pending client]
Missing CTA link:      #
Missing logo:          Text logo using display font
```

---

## 8. DEMO vs PRODUCTION

This CLAUDE.md governs **demo builds only**. The following are deliberately excluded:

| Excluded from demo | Required for production |
|-------------------|------------------------|
| SEO meta tags | `<title>`, `<meta description>`, canonical |
| Schema markup | LocalBusiness or Product schema |
| Analytics | GA4 async with preconnect hint |
| Favicon | Adaptive SVG per favicon-manifest SOP |
| robots.txt / sitemap | Required at launch |
| Self-hosted fonts | Fontsource (Astro builds) or local files |
| Lighthouse audit | All four scores 98-100/100/100/100 |

**Do not add any of the above to a demo build without explicit instruction from Jonty.**

When a demo is approved for production, a separate production CLAUDE.md will be created following the master template.

---

## 9. DEPLOYMENT

- Deploy to Vercel on personal account
- Each demo gets its own Vercel project with a preview URL
- No custom domain required for demo stage
- Share preview URL with client for review

---

## 10. WHAT TO ASK BEFORE DOING

- Video reverse mode (REVERSE_ON_EXIT true/false) — if not specified
- Brand name, product name, industry — if not provided
- Accent colour preference — if not specified
- Any specific copy or statistics to include

## WHAT TO EXECUTE WITHOUT ASKING

- Frame extraction with FFmpeg (use full path `/c/ffmpeg/bin/ffmpeg` — do not rely on PATH)
- Full index.html, css/style.css, js/app.js build per skill instructions
- Font selection (use creative judgement — no Inter, no Roboto)
- Animation type assignment per section (vary every section)
- `initDebugOverlay()` — scaffold a fixed readout showing `page X.X% | container X.X%` in every build. Comment it out before final delivery, never before client sign-off
- Deployment to Vercel

---

*CLAUDE.md — 3D Animated Product Demo*
*Prepared by ONEVENT.design — March 2026*
