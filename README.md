# Richard Townsley — Mechanical Engineering Portfolio

Source for [layjcorn.github.io](https://layjcorn.github.io). The site is laid out like a set of engineering drawing sheets: the homepage is sheet 1, and each project is its own sheet with a title block, an interactive CAD view, key figures and a write-up.

## Stack

- [Astro](https://astro.build) for static pages, with [React](https://react.dev) islands where something is interactive
- [Tailwind CSS v4](https://tailwindcss.com) for layout utilities
- [Motion](https://motion.dev) for entrance and scroll animations (skipped when reduced motion is on)
- [`<model-viewer>`](https://modelviewer.dev) for the CAD models (Draco-compressed `.glb` files in `public/models`)
- Fonts: Ransom (display), IBM Plex Sans (body), Noto Sans Mono (labels and data), all self-hosted

Two components started from [21st.dev](https://21st.dev) and were reworked to fit the drawing-sheet style:

- `src/components/WorkIndex.tsx`, from [Hover Image List](https://21st.dev/@educalvolpz/components/hover-image-list) by SmoothUI
- `src/components/Experience.tsx`, from [Timeline](https://21st.dev/@clevision/components/shadcn-studio-timeline-component-07) by Shadcn Studio

## Where things live

| What | File |
| --- | --- |
| Name, contact links, status line, resume path | `src/data/site.ts` |
| Project list (homepage cards and project order) | `src/data/projects.ts` |
| Work experience timeline and education | `src/data/experience.ts` |
| Skills | `src/data/skills.ts` |
| Project pages | `src/pages/projects/*.astro` |
| Colors | `src/styles/theme.css` |

## Changing the color palette

All colors live in `src/styles/theme.css`.

- **Quick swap:** change `--accent` at the top of that file. Text-safe shades, tints and code highlights are derived from it.
- **Try a saved palette:** add `data-palette="signal-red"` (or `safety-orange`, `layout-blue`, `solder-green`) to the `<html>` tag in `src/layouts/Base.astro`.

## Running locally

Needs Node 22 or newer.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # writes the static site to dist/
npm run preview  # serves dist/
```

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it to GitHub Pages. In the repository settings, **Pages → Build and deployment → Source** must be set to **GitHub Actions**.

Old URLs (`/mower-guard.html`, `/mechatronics.html`, `/orbital-sim.html`) redirect to the new project pages.
