# Demo Build Learnings — March 2026

---

## CLAUDE.md

- **Section label size is wrong.** CLAUDE.md states `0.7rem` for section labels. The build corrected this to `1rem` after client feedback. Update the typography scale to reflect the actual production standard.

- **Scroll % in the content structure table is ambiguous.** The ranges listed (0–20%, 20–35%, etc.) could mean page scroll % or scroll container progress % — these are two different things. Because the hero (100vh) precedes the scroll container (1200vh), there is a permanent ~8.3% offset between them. The debug overlay made this visible. Clarify that the table refers to page scroll %, and note the container % offset.

- **Stats section is listed as mandatory but isn't.** The template shows a stats section (60–75%) in every build. This build removed it because no real numeric data was available. A stats section requires actual figures — without them, the dark overlay serves no purpose and actively harms the layout. Mark stats as conditional: include only when client supplies real data.

- **Multi-demo folder structure not documented.** When multiple demos live in one repo, each needs its own subdirectory (`scale/`, `bottle/`, etc.) with its own `frames/`, `css/`, `js/`, `img/` directories. The current file structure assumes a flat project-root, which breaks when demos are organised per client. Add a note on subdirectory builds.

- **`img/` directory missing from file structure.** Static hero images (product renders, hero shots) are needed alongside the canvas animation. The current structure only lists `frames/`. Add `img/` as a standard directory.

- **Debug overlay not mentioned.** A fixed readout showing `page X.X% | container X.X%` in real time proved essential for every feedback round. It should be a standard part of every build — mention it in the WHAT TO EXECUTE WITHOUT ASKING section.

---

## frontend-design skill

- **`mix-blend-mode: difference` on the header fails with full-bleed hero images.** The skill outputs this by default for "light/dark background adaptability." When the hero has a full-bleed product image (e.g., a blue gradient background), blend mode difference causes unpredictable colour inversion on the logo and nav. Should be flagged as risky for image-heavy heroes — default to a fixed colour and remove the blend mode, or only apply it when the hero background is a flat solid.

- **`max-width: 30ch` on `.section-body` breaks right-aligned text.** The skill recommends this constraint for readability. For `.align-right` sections with `text-align: right`, a left-origin `max-width` clips the text before it reaches the right margin — the text appears truncated and doesn't right-align correctly. Either remove this recommendation or explicitly note that it conflicts with right-aligned layouts and must be dropped in those cases.

- **No pattern for a static hero image alongside the canvas.** The skill describes hero background colours and scroll-driven canvas animations but has no guidance for adding a static product photo (e.g., `<img class="hero-image">`) to the hero section. This build added a full-bleed hero image with `object-fit: cover; object-position: left center` for a landscape product shot. This is a common need for client-facing demos and should be documented — including how to layer text above it with `position: relative; z-index: 1`.

- **Section label size recommendation is too small.** The skill says "small (0.7rem), uppercase, letterspaced." Client feedback immediately pushed this to 1rem. Recommend 0.9–1rem as the baseline.

- **Semi-transparent section card backgrounds are in a grey area.** The skill forbids glassmorphism but doesn't clarify what's acceptable for text legibility on canvas. This build used `rgb(224 224 223 / 0.6)` with no blur — not glassmorphism, but not clearly permitted either. Add a note: a flat semi-transparent background (`rgba`) without `backdrop-filter: blur` is acceptable when the canvas background makes text unreadable. Blur is never acceptable.

---

## video-to-website skill

- **Section positioning formula is missing and the implied approach is wrong.** The skill says sections should use `position: absolute` with `transform: translateY(-50%)` but provides no formula for the `top` value. The naive implementation (`midpoint of enter/leave as %`) puts sections in viewport-height units instead of container-height percentages — all sections cluster near the top of the 1200vh container. The correct formula is: `top = (enter × TRIGGER_RANGE + viewportOffset) / CONTAINER_VH × 100%` where `TRIGGER_RANGE = CONTAINER_VH − 100` (accounting for the hero) and `viewportOffset` is where vertically in the viewport the section should land (50 = centered, 70 = lower third). Add this formula explicitly.

- **Hero transition trigger must be `heroSection`, not `scrollContainer`.** The skill's `initHeroTransition` example binds the circle-wipe and hero fade to `trigger: scrollContainer`. The scroll container only starts firing after the hero (100vh) has scrolled off screen — that's ~8.3% of total page scroll. The canvas reveal therefore appears to start at ~8% page, not at scroll=0. The fix: use `trigger: heroSection, start: 'top top', end: 'bottom top'` for the hero opacity fade and a full-page trigger for the canvas wipe. Document this split explicitly.

- **Lenis must be initialized at DOMContentLoaded, not after frames load.** The skill shows Lenis initialization inside the frame-loading callback. If Lenis is initialized late, the page uses native scroll during loading — ScrollTrigger state becomes inconsistent and the scroll-back bug (different behaviour on second scroll) appears. Add a hard rule: Lenis initializes at `DOMContentLoaded`, before any frame loading begins.

- **The `y` offset for section animations must exceed the viewport height.** The skill suggests `y: 50` (fade-up) and `y: 60` (stagger-up) as from-state offsets. With sections positioned at 70% of the viewport, `y: 150` is still within the visible screen — sections snap into view rather than sliding in. The correct approach is `y: window.innerHeight + 50`, which guarantees children start off-screen regardless of viewport size. Update all from-state examples.

- **Paused GSAP timeline (`tl.from()` + `tl.play()`) is unreliable for scroll-driven sections.** The skill recommends a `paused: true` timeline with `from` tweens that is played/reversed via ScrollTrigger `onUpdate`. In practice, this pattern produced sections that appeared without animation. The more reliable pattern is: `gsap.set(children, fromVars)` at setup time, `gsap.to(children, toVars)` on enter, and `gsap.set(children, fromVars)` on leave (instant reset for re-entry). Replace the timeline pattern in the skill.

- **No mention of full-page ScrollTrigger using `document.documentElement`.** Animations that need to start before the scroll container fires (e.g., marquees appearing during the hero section, canvas wipe starting at 10% page) cannot use the scroll container trigger. The correct approach is `trigger: document.documentElement, start: 'top top', end: 'bottom bottom'` for a true 0–100% page trigger. Document this pattern.

- **Continuous marquee scrub causes mid-travel re-entry when a marquee repeats.** The skill shows marquee x driven by a single GSAP scrub from container start to end. When a marquee needs two separate visibility windows (e.g., 3–20% and 75–90%), the continuous scrub means the text arrives mid-travel at the start of the second window. The solution is phase-based x calculation inside the ScrollTrigger `onUpdate`: reset x to the start position at each visibility window entry. Document this as the standard approach for repeating marquees.

- **No documentation of the multi-layer marquee (canvas sandwich) technique.** The most visually effective marquee treatment in this build used three layers: marquee-1 behind the canvas (`z-index: 4`), the canvas at `z-index: 5`, and marquee-3 (duplicate text with white band background and faint text colour) above the canvas at `z-index: 12`. This creates a depth effect where the product appears to move through the marquee text. It is not discoverable from the skill as written and should be added as an optional advanced technique.

- **`TRIGGER_RANGE` constant is undocumented but critical.** The skill mentions `CONTAINER_VH` but not `TRIGGER_RANGE` (= `CONTAINER_VH − 100` to account for the hero). This constant is required for the correct section positioning formula and for translating between page % and container %. It should be defined alongside `CONTAINER_VH` in the constants block.

- **No guidance on canvas wipe timing with `REVERSE_ON_EXIT = true`.** With reverse mode, the canvas wipe should be delayed (this build delayed to 10% page) so the product is not visible too early. The hero image and opening animation need breathing room. Add a note: when `REVERSE_ON_EXIT = true`, delay the canvas wipe to start at ~10% page scroll and use `document.documentElement` as the trigger.

- **Debug overlay should be built by default.** Given how much iteration scroll timing requires, the debug overlay (fixed `page X.X% | container X.X%` readout) should be scaffolded into every build as a standard dev tool. Include it in the Step 6 build instructions, toggled by a single `initDebugOverlay()` call that can be commented out before delivery.

---

## General notes

- **FFmpeg is not on PATH — absolute path required.** The skill says "FFmpeg is installed at `C:\ffmpeg\bin\` and on PATH" but `ffmpeg` as a bare command fails in bash. Every FFmpeg call must use the full path `/c/ffmpeg/bin/ffmpeg`. Update the skill's extraction commands.

- **The `scale/` subdirectory approach works well for multi-demo repos.** Organising each demo in its own named subdirectory (with its own `frames/`, `css/`, `js/`, `img/`) inside a single repo enables easy comparison across builds and cleaner Vercel deployments. Worth formalising as the standard structure for ONEVENT.design.

- **Page % and container % are the client's natural reference frame for feedback.** Without the debug overlay, all feedback was in approximate thirds ("halfway up the screen," "at the bottom") which required multiple correction rounds. Once the overlay was added, feedback became exact ("74.8%/72.7%"). The overlay should be present from build day one.

- **Hero image `object-position` depends on subject position in the source file.** When a landscape product image has the subject on the LEFT side of the frame, `object-position: left center` is needed to keep it visible when the image is full-bleed. This is not obvious and tripped up the initial 65%-width implementation. Confirm subject position in the source before writing the CSS.
