---
name: brand-and-mockup-design
description: >-
  Craft-first brand identity, editorial mobile app mockups, and high-readability social/App Store
  showcase slides built on real practitioner rules (Refactoring UI, Learn UI Design, Opal/One Sec/
  Gentler Streak/Flighty teardowns, Swiss editorial grids, and Anti-AI-Slop principles). Use when
  designing brand visuals, X/LinkedIn/Product Hunt launch mockups, App Store screenshots, or
  updating this skill with new design references.
---

# Brand & Mockup Design — Practitioner Master Skill

A living, anti-AI-slop design playbook synthesized from top real-world UI/brand practitioners and
category-leading indie apps. Every rule optimizes for **3-second comprehension on a mobile feed**,
**tactile human craft**, and **effortless readability without pinch-zooming**.

---

## 1. The Anti-AI-Slop Blacklist (Never Do These)

AI-generated and generic template mockups fail because they all look identical. Strictly avoid:
- **The "Dark Glow Template" trap:** Putting every slide on the same dark radial-gradient canvas
  with a centered bold sans headline, centered muted gray subtitle, and one shrunken centered phone.
- **Tiny, unreadable phones:** Floating a whole phone at 50% canvas height forces UI text below
  10px on an X mobile timeline. If a viewer has to zoom in to read the app, the mockup failed.
- **Default algorithmic type:** Using only `Inter` / `Plus Jakarta Sans` / `Space Grotesk` at
  uniform weights with zero optical tracking or editorial contrast.
- **Grey text on colored surfaces:** (Refactoring UI rule) Neutral grey on rich color creates muddy
  contrast. Always tint secondary text from the surface hue or use translucent off-white/ink.
- **Sterile perfection:** Flat synthetic gradients, glossy 3D floating spheres, neon glows, and
  cluttered 3-column feature boxes.
- **Buzzword copy:** Never write *"Revolutionize"*, *"Seamless"*, *"Unlock"*, *"Supercharge"*,
  *"Introducing..."*, or hashtag spam (`#buildinpublic #indiedev`). Write like a calm human.

---

## 2. Readability & Visual Hierarchy Rules

Distilled from **Steve Schoger & Adam Wathan (*Refactoring UI*)**, **Erik Kennedy (*Learn UI Design*)**,
and **Mobbin / App Store conversion teardowns**:

1. **The 3-Second Thumbnail Rule:** Design every slide so its main headline AND core UI element are
   instantly legible at 300px phone-feed width.
2. **One Idea Per Slide:** Never explain 3 features on one card. Dedicate each slide to one clear
   emotional or functional payoff.
3. **3–6 Word Headlines:** Short, outcome-led phrases (*"Pause before the scroll."*, *"Your pace,
   your rules."*). Never label screens literally (*"Settings Dashboard Screen"*).
4. **Crop Big Instead of Shrinking Small:** Anchor the device frame generously so it crops cleanly
   at the bottom or side edge, making the live UI **1.35×–1.6× larger** than a full-length floating
   phone.
5. **Zoomed UI Callouts (Behance / Layers.to technique):** When showcasing a key interaction (e.g.,
   a 1–10 min snooze bar, toggle, or metric), pull that single component out as a crisp, magnified
   floating card with realistic soft shadow and generous internal padding.
6. **Typography Craft:**
   - Pair an **expressive editorial serif** (for italicized focal words, pull quotes, and brand soul)
     with a **clean humanist/geometric sans** (for crisp scanning and UI controls).
   - Tight negative tracking (`-0.03em`) and tight line-height (`1.06–1.12`) on large display
     headlines; generous tracking (`+0.08em–0.12em`) on small uppercase metadata labels.
   - Never use pure `#000000` on pure `#FFFFFF` — use warm paper/alabaster (`#F4EFE3`–`#F7F5F0`)
     and deep ink/charcoal (`#0D352C` or `#181A19`) for tactile print-like comfort.
7. **Hierarchy Through Weight + Color, Not Just Size:** Keep each screen/card to 2–3 clear levels:
   King (focal headline / primary CTA), Supporting (1 short subtitle), Pawn (quiet metadata/index).

---

## 3. Editorial Composition & Carousel Rhythm

Distilled from **Swiss Grid / Pinterest Editorial Showcases**, **Gentler Streak**, **One Sec**,
**Opal**, and **Flighty**:

- **Alternate Canvas Tones Across Slides:** Never make 6 identical dark slides. Alternate between:
  1. **Warm Paper / Alabaster** (editorial daylight calm, ultra-high readability on X dark & light feeds)
  2. **Deep Brand Ink** (dramatic contrast for the product's signature "magic moment")
  3. **Warm Sand / Linen** (tactile mid-tone break for setup/configuration steps)
- **Tactile Paper Grain:** Overlay a subtle SVG fractal-noise paper grain (`opacity: 0.025–0.035`)
  over flat matte surfaces so slides feel like print monographs rather than flat CSS rectangles.
- **Swiss Editorial Anchors:** Add a quiet top metadata bar (`01 / 06` · `BRAND NAME` separated by a
  crisp 1px hairline rule) and commit to **left-aligned asymmetric layouts** alongside deliberate
  centered moments so the deck has real magazine cadence.
- **40% Breathing Whitespace:** Let typography and device crops breathe. If a slide feels crowded,
  remove elements—never shrink font sizes to cram more in.

---

## 4. High-Converting Carousel Storyboard (5–6 Slides)

| Slide | Aspect | Role | Composition |
| :--- | :--- | :--- | :--- |
| **01. Hero** | `16:9` (`1200×675`) or `6:5` (`1200×1000`) | Stop the thumb + instant pitch | Split asymmetric layout: bold editorial headline + 1-line pitch + 3 proof chips on left; oversized cropped hero phone + 1 floating metric callout on right. |
| **02. Magic Moment** | `4:5` (`1080×1350`) | Show the product's core feeling | Deep brand-ink poster; big cropped phone showing the signature interaction + crisp 3-step visual flow (`Open → Pause → Decide`). |
| **03. Control / Key Feature** | `4:5` (`1080×1350`) | Kill the main user objection | Warm paper canvas; large phone + magnified floating UI callout card highlighting the signature control so it reads effortlessly on mobile. |
| **04. Effortless Setup** | `4:5` (`1080×1350`) | Prove it takes 30 seconds | Warm sand/linen canvas; crisp zoomed UI showing app/item selection with large readable rows and toggles. |
| **05. Personalization** | `4:5` (`1080×1350`) | Show flexibility | Deep brand-ink or paper canvas; large zoomed settings/rules view with clean pill controls. |
| **06. Outcome & Trust** | `4:5` (`1080×1350`) | Emotional payoff + privacy/proof | Warm paper canvas; oversized 3-stat Swiss strip above a clean cropped dashboard screen. |

---

## 5. Production & Visual QA Workflow

1. **Always Render Programmatically with Real Fonts:** Use local `.ttf`/`.otf` brand fonts inside
   HTML/CSS/SVG rendered via headless Chrome (`--headless=new --force-device-scale-factor=2`) so
   typography, UI controls, and non-Latin/Arabic scripts (Uthmani diacritics, RTL) are 100% razor-sharp
   with zero AI text mangling.
2. **Mandatory Visual Inspection Loop:** After rendering PNGs, open and inspect **every single PNG**
   using `read_file`. Check:
   - **Squint test:** Can you read the headline and main UI element immediately at small preview size?
   - **Orphan / wrapping check:** No single stray word or lone pill wrapping onto a second line.
   - **Padding & safe-zone check:** No text touching borders, arches, or device bezels.
   - **Contrast check:** High luminance separation on both light and dark canvases.
3. **Iterate until 100% crisp**, then export to the project's `mockups/` folder and present in a
   swipeable carousel artifact.

---

## 6. Source Vault & Living Updates

Synthesized from:
- **Adam Wathan & Steve Schoger** — *Refactoring UI* (hierarchy via weight/color, tinted secondary text, 4px spacing scales, removing unnecessary boxes)
- **Erik Kennedy** — *Learn UI Design* (mobile font size baselines, King/Pawn hierarchy, open letterforms, contrast over size)
- **Category-Leading App Teardowns** — *One Sec*, *Opal*, *Gentler Streak*, *Flighty*, *Daylight* (3-second rule, outcome-led 3–5 word copy, mirroring product emotion in canvas palette)
- **Editorial & Indie Launch Craft** — *Mobbin*, *Screens.design*, *Behance / Layers.to* zoomed UI callout posters, Swiss asymmetric grids, and Anti-AI-Slop tactile craft (2025–2026)

> **Updating this skill:** Whenever the user shares a great X thread, Pinterest pin, YouTube design
> breakdown, or app teardown, extract its concrete, actionable rules (not vague praise) and append
> them directly to the relevant section above + log the source here.
