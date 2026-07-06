# Photo Mosaic

A browser-only web page that turns uploaded photos into tile mosaics using the Canvas API. No build step or server required.

## Open locally

**Option 1 — double-click**

Open `index.html` in your browser. File upload and canvas rendering work with the `file://` protocol.

**Option 2 — static file server (recommended for development)**

From this folder, run one of:

```bash
# Python 3
python -m http.server 8080

# Node (npx, no install)
npx serve .

# PHP
php -S localhost:8080
```

Then visit `http://localhost:8080` in your browser.

## Usage

1. Upload a JPEG, PNG, or WebP image.
2. Adjust tile size and gap with the sliders.
3. Click **Regenerate** to update the mosaic (or use live updates once wired).
4. Click **Download PNG** to save the result.
