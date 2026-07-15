# Photo Mosaic

A browser-only web page that turns uploaded photos into tile mosaics using the Canvas API. No build step or server required.

## Open locally

**Option 1 — double-click**

Open `index.html` in your browser. File upload and canvas rendering work with the `file://` protocol.

**Option 2 — static file server (recommended for development)**

From this folder, run one of:

```bash
npx serve .
```

Then visit `http://localhost:8080` in your browser.

## Usage

1. Upload a JPEG, PNG, or WebP image.
2. Adjust tile size and gap with the sliders.
3. Click **Regenerate** to update the mosaic (or use live updates once wired).
4. Click **Download PNG** to save the result.

## Start Tests

```bash
npx serve .
cd e2e
npx playwrigh test
```