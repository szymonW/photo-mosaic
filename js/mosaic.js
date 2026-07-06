/**
 * mosaic.js
 * -----------------------------------------------------------------------
 * Pure canvas-based mosaic generator. No dependencies.
 *
 * Exposes a single global: window.PhotoMosaic
 *   PhotoMosaic.render(sourceCanvas, targetCanvas, options) -> { width, height }
 *
 * The source canvas must already contain the image to mosaic-ify
 * (drawn at whatever resolution you want tiles sampled from).
 * The target canvas is resized and painted with the result.
 * -----------------------------------------------------------------------
 */
(function (global) {
  'use strict';

  /**
   * Renders a tile mosaic from sourceCanvas onto targetCanvas.
   *
   * @param {HTMLCanvasElement} sourceCanvas
   * @param {HTMLCanvasElement} targetCanvas
   * @param {Object} [options]
   * @param {number} [options.tileSize=16]  Tile edge length, in source-image pixels.
   * @param {number} [options.gap=0]        Gap between tiles, in output pixels.
   * @param {'square'|'circle'} [options.shape='square']
   * @returns {{width:number, height:number}} Final pixel dimensions of the mosaic.
   */
  function render(sourceCanvas, targetCanvas, options) {
    if (!(sourceCanvas instanceof HTMLCanvasElement)) {
      throw new Error('PhotoMosaic.render: sourceCanvas must be a <canvas> element');
    }
    if (!(targetCanvas instanceof HTMLCanvasElement)) {
      throw new Error('PhotoMosaic.render: targetCanvas must be a <canvas> element');
    }

    const width = sourceCanvas.width;
    const height = sourceCanvas.height;

    if (!width || !height) {
      throw new Error('PhotoMosaic.render: sourceCanvas has no image data (width/height is 0)');
    }

    const opts = Object.assign(
      { tileSize: 16, gap: 0, shape: 'square' },
      options || {}
    );

    const tileSize = clampInt(opts.tileSize, 1, Math.max(width, height));
    const gap = clampInt(opts.gap, 0, tileSize);

    const srcCtx = sourceCanvas.getContext('2d', { willReadFrequently: true });
    const srcData = srcCtx.getImageData(0, 0, width, height).data;

    const cols = Math.ceil(width / tileSize);
    const rows = Math.ceil(height / tileSize);

    // Output size = source size + inserted gaps. Computed this way (rather
    // than cols/rows * (tileSize + gap)) so that partial edge tiles - which
    // happen whenever tileSize doesn't evenly divide width/height - don't
    // leave a transparent strip at the right/bottom edge of the canvas.
    targetCanvas.width = Math.max(1, width + (cols - 1) * gap);
    targetCanvas.height = Math.max(1, height + (rows - 1) * gap);

    const ctx = targetCanvas.getContext('2d');
    ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);

    for (let row = 0; row < rows; row++) {
      const y0 = row * tileSize;
      const y1 = Math.min(y0 + tileSize, height);
      const drawY = y0 + row * gap;
      const drawH = y1 - y0;

      for (let col = 0; col < cols; col++) {
        const x0 = col * tileSize;
        const x1 = Math.min(x0 + tileSize, width);
        const drawX = x0 + col * gap;
        const drawW = x1 - x0;

        const { r, g, b } = averageColor(srcData, width, x0, y0, x1, y1);
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;

        if (opts.shape === 'circle') {
          const cx = drawX + drawW / 2;
          const cy = drawY + drawH / 2;
          const radius = Math.min(drawW, drawH) / 2;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(drawX, drawY, drawW, drawH);
        }
      }
    }

    return { width: targetCanvas.width, height: targetCanvas.height };
  }

  /**
   * Average RGB color of a rectangular block within an RGBA ImageData buffer.
   * @private
   */
  function averageColor(data, imageWidth, x0, y0, x1, y1) {
    let r = 0, g = 0, b = 0, count = 0;

    for (let y = y0; y < y1; y++) {
      let idx = (y * imageWidth + x0) * 4;
      for (let x = x0; x < x1; x++) {
        r += data[idx];
        g += data[idx + 1];
        b += data[idx + 2];
        idx += 4;
        count++;
      }
    }

    if (count === 0) return { r: 0, g: 0, b: 0 };

    return {
      r: Math.round(r / count),
      g: Math.round(g / count),
      b: Math.round(b / count),
    };
  }

  function clampInt(value, min, max) {
    const n = Math.round(Number(value));
    if (Number.isNaN(n)) return min;
    return Math.min(max, Math.max(min, n));
  }

  global.PhotoMosaic = { render };
})(window);
