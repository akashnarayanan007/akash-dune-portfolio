# Akash Narayanan — Beyond the Ordinary

Dune-inspired portfolio for AI and data science internships and freelance projects.

## Run locally

Serve `dist` with any static web server, for example:

```sh
python -m http.server 8000 --directory dist
```

## Deploy on Vercel

Import this repository. The root `vercel.json` selects the `dist` directory with no build or dependency installation required.

## Contents

- `dist/index.html`: portfolio content
- `dist/style.css`: responsive visual design
- `dist/*.js`: interactions and animation
- `dist/assets/`: artwork, project covers and master resume
- `projects-data.json`: project catalog reference


## Cinematic edition

Original Dune-inspired motion system using local Three.js, procedural GPU dunes and eclipse lighting, and scroll-responsive spice particles that form a rotating Caladan sphere. Native scrolling drives chapter colors, text reveals, orbit lines, and project card motion. The project archive retains 14 personal repositories and two collaborations.

The renderer caps pixel density and reduces resolution under sustained slow frames. It pauses while the page is hidden and respects reduced-motion preferences and the Motion toggle. A lightweight animated Canvas 2D fallback serves browsers without WebGL. No external animation or model downloads are required.

Validation: JavaScript syntax checks; desktop and 390px iframe browser checks; project filters and details; contact dialog, mobile menu, motion toggle; shader pairs compiled and linked on Mesa EGL. Browser WebGL was disabled in the test environment, so browser visual QA covered the fallback, not physical-GPU performance.


## Cinematic presentation
The About chapter uses a photographic Caladan environment, restrained spice atmosphere and a scroll-driven title reveal. A tailored black-suit portrait sits beside the biography. The closing sequence pushes into a photorealistic stone corridor and dissolves into Arrakis before revealing the contact invitation. These are original Dune-inspired assets, not Lusion assets or a frame-exact recreation.

Animation uses native scrolling, composited image transforms and a bounded Canvas particle layer. It pauses offscreen and in hidden tabs, supports reduced motion and the motion control, and provides skip links. The existing Three.js hero remains with its fallback. The owner-supplied Keating’s Triumph recording is hosted as compressed Opus audio. Native audio attempts playback on arrival and, when browser autoplay policy blocks it, retries on a visitor click or keypress. A Sound on/off toggle reflects playback and remembers explicit mute preferences. Hidden tabs pause playback. No YouTube player is used.

Motion enrichment adds a bounded cursor spice wake, light drift, editorial reveals, portrait parallax, interactive card highlights, link underlines, menu/dialog entrances and hover feedback. Pointer work stops after settling; ambient animations pause offscreen and in hidden tabs. Reduced motion and Motion off disable the enhancements.
