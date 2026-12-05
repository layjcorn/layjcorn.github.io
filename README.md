# Richard Townsley's Mechanical Engineering Portfolio

A personal mechanical engineering portfolio highlighting hardware-software integration, mechatronics, and mechanical design. Built from scratch; lightweight, zero-dependencies.

## Features

* **Interactive 3D Rendering**: Implements Google's `<model-viewer>` to allow complex CAD assembly viewing in-browser.
* **Kinematic Animations**: JavaScript loop applies continuous, physics-based idle rotations (pitch, yaw, roll) to the 3D elements.
* **Responsive Architecture**: Fully responsive CSS Grid + Flexbox layouts for widescreen desktop or mobile viewports.
* **Performance Optimized**: Planar Decimation and Google Draco compression to showcase heavily engineered mechanical assemblies with minimal bandwidth overhead.

## Technology Stack

* **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+)
* **3D Web Integration**: `<model-viewer>` component
* **Asset Pipeline**: SOLIDWORKS, OnShape, Blender

## Changing the Color Palette

All colors live in `assets/css/theme.css`.

* **Quick swap:** change `--accent` at the top of that file. Tints, hover backgrounds, text-safe shades and code highlights are all derived from it.
* **Preview a saved palette on one page:** add `data-palette="signal-red"` (or `safety-orange`, `layout-blue`, `solder-green`) to that page's `<html>` tag.

## Animation

Entrance animations use [Motion](https://motion.dev) (vendored at `assets/vendor/motion.js`, MIT). They are skipped for visitors with reduced motion turned on, and content stays visible if the script fails.

## Running Locally

Because this project dynamically fetches local 3D model files (`.glb`), opening the `index.html` file directly from your file explorer may cause CORS security blocks in modern browsers. 

To view and edit the site locally, you must serve it through a local web server.

**Option 1: Python (Terminal/Command Prompt)**
If you have Python installed, open your terminal in the root project directory and run:
```bash
python -m http.server 8000
