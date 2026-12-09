---
name: Exploring eLearning Tools
description: A quiet editorial course portfolio for six weeks of learning artifacts.
colors:
  paper: "#fffefa"
  ink: "#1c1c1c"
  muted-ink: "#454545"
  blue: "#8db9e4"
  blue-wash: "#edf5fc"
  blue-ink: "#244c73"
  coral: "#ff8760"
  coral-wash: "#fff0e9"
  yellow: "#fade3c"
  yellow-wash: "#fffbe5"
  pink: "#ffbcd8"
  pink-wash: "#fff0f6"
  rule: "#c9d1d7"
  focus: "#a94327"
typography:
  display:
    fontFamily: "Avenir Next, Avenir, Segoe UI, sans-serif"
    fontSize: "clamp(3.15rem, 7.8vw, 5.75rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Avenir Next, Avenir, Segoe UI, sans-serif"
    fontSize: "1rem"
    lineHeight: 1.6
  subtitle:
    fontFamily: "Avenir Next, Avenir, Segoe UI, sans-serif"
    fontSize: "clamp(1.2rem, 2.2vw, 1.55rem)"
    fontWeight: 500
  introduction:
    fontFamily: "Avenir Next, Avenir, Segoe UI, sans-serif"
    fontSize: "clamp(1.05rem, 1.8vw, 1.2rem)"
  section:
    fontFamily: "Avenir Next, Avenir, Segoe UI, sans-serif"
    fontSize: "clamp(1.7rem, 2.7vw, 2.15rem)"
    fontWeight: 600
  section-note:
    fontFamily: "Avenir Next, Avenir, Segoe UI, sans-serif"
    fontSize: "0.9rem"
  week-title:
    fontFamily: "Avenir Next, Avenir, Segoe UI, sans-serif"
    fontSize: "clamp(1.25rem, 2.2vw, 1.55rem)"
    fontWeight: 600
  week-meta:
    fontFamily: "Avenir Next, Avenir, Segoe UI, sans-serif"
    fontSize: "0.95rem"
  footer:
    fontFamily: "Avenir Next, Avenir, Segoe UI, sans-serif"
    fontSize: "0.875rem"
---

## Overview

**Creative North Star: The Course Index.** This is an editorial reading surface for six weeks of experiments. The interface gives each topic room to breathe and lets future artifacts, reflections, and embeds become the focus.

The existing portfolio contributes its airy blue, coral, yellow, and pink palette, open type, generous space, and quick underline behavior. Its composition is not repeated here.

## Colors

**The Coordinated Color Rule.** The page stays on warm off-white, with a plain section heading. Small week-number blocks cycle through blue, coral, yellow, and pink; soft matching washes appear on hover, focus within, or a linked target. Near-black ink carries the content and preserves contrast.

## Typography

The display title has a large, open sans-serif voice. Supporting copy stays in a comfortable reading measure. Tabular numerals keep the six-week sequence aligned.

## Layout

**The Growing Entry Rule.** Each weekly entry starts as a ruled row and grows vertically when a link, reflection, or embed is added. The page uses one wide container; the introductory copy keeps a narrower reading measure while the title shares its row with the course illustration on wide screens. At phone widths, content remains in one column with the number beside its heading.

Long titles may wrap within their column, including at enlarged text sizes; they must not create horizontal scrolling.

**The Equivalent Response Rule.** Each weekly heading is a real permalink with a 44px minimum touch target. Hover, keyboard focus within, and touch navigation to the linked target produce matching row emphasis. The browse link receives a fast coral underline fill on hover, focus, and press. Reduced-motion settings keep the color feedback and remove movement.

## Elevation & Depth

The site is flat. Fine rules separate content; shadows and decorative layering are absent.

## Shapes

The page uses straight edges and simple horizontal rules. No cards or rounded containers frame the weekly work.

## Components

- **Weekly entry:** two-digit week number in a color block, linked topic heading, description or status, then optional artifact content.
- **Text link:** underline in the reading flow, a coral underline fill on hover, and a strong visible focus outline.
- **Form disclosure:** a square blue-wash button with a coral bottom rule. The form stays closed by default; the button reports its state with `aria-expanded`, reveals the tall embed, and keeps the same hover and focus language as other controls. Reduced-motion visitors receive the state change without animation.
- **Embed:** responsive 16:9 wrapper for media with a named iframe and a quiet blue fallback surface. Tall forms use a narrower wrapper and a viewport-aware iframe height to limit nested scrolling on phones.
- **Podcast embed:** the Week 4 player uses the same media wrapper, with a minimum height for Spotify controls on phones. The standard iframe stays available if Spotify's video API is unavailable.
- **Screencast embed:** Week 5 uses the existing 16:9 media wrapper and the same compact resource-list spacing as Week 4.
- **Illustration:** one local SVG extends into the hero's open right side at a large scale, while the HTML title stays in front and readable. It moves beneath the title on narrower screens. The same responsive file is the described Week 3 artifact.
- **Footer credit:** a small, understated name below the weekly work.

## Do's and Don'ts

- Do keep each week easy to scan and edit in place.
- Do let the artifacts supply future visual interest.
- Don't add decorative imagery, large scroll animations, or extra navigation to this Week 1 shell.
