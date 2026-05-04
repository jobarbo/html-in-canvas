# HTML-in-Canvas Quick Demo (Vite)

This repo contains a minimal Vite demo for the WICG HTML-in-Canvas experimental API.

## What this tests

- `layoutsubtree` / `layoutSubtree`
- `canvas.onpaint`
- `canvas.requestPaint()`
- `CanvasRenderingContext2D.drawElementImage()`
- DOM transform synchronization returned by `drawElementImage()`

## Browser setup

1. Install/open **Chrome Canary**.
2. Enable: `chrome://flags/#canvas-draw-element`
3. Relaunch Canary.

## Run locally

From this folder:

```bash
npm install
npm run dev
```

Then open the local URL shown by Vite (usually `http://localhost:5173/`).

## Build

```bash
npm run build
npm run preview
```

## Notes

- If the feature is not enabled/supported, the demo renders a fallback message in the canvas.
- The right-side controls update draw transforms and manually trigger `requestPaint()`.
- Interacting with the form inside the canvas child should trigger repaints and keep hit testing/accessibility aligned via CSS transform sync.

## Reference

- WICG explainer: https://github.com/WICG/html-in-canvas
- Demo sources: https://github.com/WICG/html-in-canvas/tree/main/Examples
