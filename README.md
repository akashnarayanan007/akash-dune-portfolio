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


## Reference-guided motion sequences

The About sequence transitions from a dense particle cloud and oversized name to a cloaked explorer beneath a light beam. The finale uses a scroll-driven rotating corridor, floating crystals and sigils, and a closing invitation. Both sequences have WebGL and Canvas 2D renderers, native scrolling, skip links, reduced-motion support and offscreen pausing. Models and graphics are procedural original Dune-inspired adaptations, not Lusion assets.

The public soundtrack is an original synthesized ambient loop, enabled only by visitor interaction and paused in hidden tabs. Subtle interaction tones use Web Audio. Recording-derived audio is withheld pending explicit public-sharing approval.
