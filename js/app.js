/**
 * app.js
 * -----------------------------------------------------------------------
 * Wires the page UI to the mosaic engine defined in mosaic.js.
 * Relies on window.PhotoMosaic (see mosaic.js).
 * -----------------------------------------------------------------------
 */
(function () {
  'use strict';

  const fileInput = document.getElementById('file-input');
  const tileSizeInput = document.getElementById('tile-size');
  const tileSizeValue = document.getElementById('tile-size-value');
  const gapInput = document.getElementById('gap');
  const gapValue = document.getElementById('gap-value');
  const regenerateBtn = document.getElementById('regenerate');
  const downloadBtn = document.getElementById('download');
  const statusEl = document.getElementById('status');

  const previewCanvas = document.getElementById('preview');
  const mosaicCanvas = document.getElementById('mosaic');
  const sourceCanvas = document.getElementById('source'); // hidden, full-res working canvas

  const MAX_DIMENSION = 1200; // cap source resolution so tile math stays fast

  let hasImage = false;

  init();

  function init() {
    fileInput.addEventListener('change', onFileSelected);
    tileSizeInput.addEventListener('input', onTileSizeInput);
    gapInput.addEventListener('input', onGapInput);
    regenerateBtn.addEventListener('click', () => generateMosaic({ announce: true }));
    downloadBtn.addEventListener('click', onDownload);

    setStatus('Upload a photo to get started.');
  }

  function onFileSelected(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
      setStatus('Unsupported file type. Please choose a JPEG, PNG, or WebP image.', true);
      return;
    }

    setStatus('Loading image…');

    const reader = new FileReader();
    reader.onerror = () => setStatus('Could not read that file. Please try again.', true);
    reader.onload = () => loadImage(reader.result);
    reader.readAsDataURL(file);
  }

  function loadImage(dataUrl) {
    const img = new Image();
    img.onload = () => {
      drawToSource(img);
      drawToPreview();
      hasImage = true;
      regenerateBtn.disabled = false;
      downloadBtn.disabled = false;
      generateMosaic({ announce: false });
      setStatus(`Loaded image (${sourceCanvas.width}×${sourceCanvas.height}px).`);
    };
    img.onerror = () => setStatus('Could not load that image. Please try a different file.', true);
    img.src = dataUrl;
  }

  function drawToSource(img) {
    let { width, height } = img;

    if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
      const scale = MAX_DIMENSION / Math.max(width, height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
    }

    sourceCanvas.width = width;
    sourceCanvas.height = height;

    const ctx = sourceCanvas.getContext('2d');
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
  }

  function drawToPreview() {
    previewCanvas.width = sourceCanvas.width;
    previewCanvas.height = sourceCanvas.height;
    const ctx = previewCanvas.getContext('2d');
    ctx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
    ctx.drawImage(sourceCanvas, 0, 0);
  }

  function onTileSizeInput() {
    tileSizeValue.textContent = tileSizeInput.value;
    if (hasImage) generateMosaic({ announce: false });
  }

  function onGapInput() {
    gapValue.textContent = gapInput.value;
    if (hasImage) generateMosaic({ announce: false });
  }

  function generateMosaic({ announce }) {
    if (!hasImage) return;

    try {
      const tileSize = Number(tileSizeInput.value);
      const gap = Number(gapInput.value);

      window.PhotoMosaic.render(sourceCanvas, mosaicCanvas, { tileSize, gap });

      if (announce) {
        setStatus(`Mosaic regenerated (tile size ${tileSize}px, gap ${gap}px).`);
      }
    } catch (err) {
      setStatus(`Failed to generate mosaic: ${err.message}`, true);
    }
  }

  function onDownload() {
    if (!hasImage) return;

    mosaicCanvas.toBlob((blob) => {
      if (!blob) {
        setStatus('Could not export the mosaic. Please try again.', true);
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'mosaic.png';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setStatus('Mosaic downloaded as mosaic.png.');
    }, 'image/png');
  }

  function setStatus(message, isError) {
    statusEl.textContent = message;
    statusEl.classList.toggle('status--error', Boolean(isError));
  }
})();
