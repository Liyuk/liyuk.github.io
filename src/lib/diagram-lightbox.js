// Native dialog viewer for article diagrams, Mermaid SVGs, hero figures, and prose images.
(function () {
  'use strict';

  const dialog = document.querySelector('[data-diagram-viewer]');
  if (!(dialog instanceof HTMLDialogElement)) return;

  const image = dialog.querySelector('[data-diagram-viewer-image]');
  const title = dialog.querySelector('[data-diagram-viewer-title]');
  const original = dialog.querySelector('[data-diagram-viewer-original]');
  const close = dialog.querySelector('[data-diagram-viewer-close]');
  const zoomOut = dialog.querySelector('[data-diagram-zoom-out]');
  const zoomIn = dialog.querySelector('[data-diagram-zoom-in]');
  const zoomReset = dialog.querySelector('[data-diagram-zoom-reset]');
  const zoomValue = dialog.querySelector('[data-diagram-zoom-value]');
  if (
    !(image instanceof HTMLImageElement) ||
    !(title instanceof HTMLElement) ||
    !(original instanceof HTMLAnchorElement) ||
    !(close instanceof HTMLButtonElement) ||
    !(zoomOut instanceof HTMLButtonElement) ||
    !(zoomIn instanceof HTMLButtonElement) ||
    !(zoomReset instanceof HTMLButtonElement) ||
    !(zoomValue instanceof HTMLElement)
  ) {
    return;
  }

  let zoom = 100;
  let activeBlobUrl = null;
  const zoomLabel = dialog.getAttribute('data-diagram-zoom-label') || 'Zoom diagram';

  const revokeBlob = () => {
    if (activeBlobUrl) {
      URL.revokeObjectURL(activeBlobUrl);
      activeBlobUrl = null;
    }
  };

  const updateZoom = () => {
    image.style.width = `${zoom}%`;
    zoomValue.textContent = `${zoom}%`;
    zoomOut.disabled = zoom <= 100;
    zoomIn.disabled = zoom >= 250;
  };

  const openViewer = ({ src, alt, heading, originalHref }) => {
    image.src = src;
    image.alt = alt || '';
    title.textContent = heading || alt || document.title;
    if (originalHref) {
      original.href = originalHref;
      original.hidden = false;
    } else {
      original.removeAttribute('href');
      original.hidden = true;
    }
    zoom = 100;
    updateZoom();
    dialog.showModal();
    close.focus();
  };

  const serializeMermaidSvg = (svg) => {
    const clone = svg.cloneNode(true);
    if (!(clone instanceof SVGSVGElement)) return null;
    const vb = (clone.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
    if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) {
      clone.setAttribute('width', String(vb[2]));
      clone.setAttribute('height', String(vb[3]));
    }
    clone.style.maxWidth = 'none';
    clone.style.maxHeight = 'none';
    clone.style.width = '';
    clone.style.height = '';

    const cs = getComputedStyle(document.documentElement);
    const val = (name, fallback) => cs.getPropertyValue(name).trim() || fallback;
    const paper = val('--paper', '#f8f9f8');
    const paperStrong = val('--paper-strong', '#f2f2f1');
    const ink = val('--ink', '#1b211e');
    const line = val('--line', '#e4e5e3');
    const accent = val('--accent', '#0f7b5f');
    const accentSoft = val('--accent-soft', '#e3f1ec');
    const idSel = clone.id ? `#${CSS.escape(clone.id)}` : 'svg';

    const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    style.textContent = [
      `svg { background: ${paper}; }`,
      `${idSel} .node rect, ${idSel} .node circle, ${idSel} .node ellipse, ${idSel} .node polygon, ${idSel} .node path { fill: ${accentSoft} !important; stroke: ${accent} !important; }`,
      `${idSel} .cluster rect { fill: ${paperStrong} !important; stroke: ${line} !important; }`,
      `${idSel} .flowchart-link, ${idSel} .edgePath .path, ${idSel} .transition { stroke: ${accent} !important; }`,
      `${idSel} .marker, ${idSel} .arrowheadPath { fill: ${accent} !important; stroke: ${accent} !important; }`,
      `${idSel} .label, ${idSel} .label span, ${idSel} .label p, ${idSel} .label text, ${idSel} .cluster text, ${idSel} .cluster span, ${idSel} span { color: ${ink} !important; fill: ${ink} !important; }`,
      `${idSel} .edgeLabel, ${idSel} .edgeLabel p, ${idSel} .labelBkg { background-color: ${paper} !important; }`,
      `${idSel} .edgeLabel rect { fill: ${paper} !important; opacity: 1 !important; }`,
      `${idSel} .divider { stroke: ${line} !important; }`,
    ].join('\n');
    clone.append(style);

    const xml = new XMLSerializer().serializeToString(clone);
    return URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }));
  };

  // Wrap Mermaid .scroll-wrap blocks with a stationary corner zoom button so the
  // button never scrolls off-screen on mobile while preserving .scroll-wrap's tabIndex.
  document.querySelectorAll('.prose .scroll-wrap').forEach((wrap) => {
    const svg = wrap.querySelector(':scope > svg[id^="mermaid-"]');
    if (!(svg instanceof SVGSVGElement)) return;
    if (wrap.closest('.diagram-block')) return;

    const block = document.createElement('div');
    block.className = 'diagram-block';
    wrap.parentNode?.insertBefore(block, wrap);
    block.append(wrap);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'diagram-expand-btn';
    btn.textContent = zoomLabel;
    btn.setAttribute('aria-label', zoomLabel);
    btn.addEventListener('click', () => {
      revokeBlob();
      const blobUrl = serializeMermaidSvg(svg);
      if (!blobUrl) return;
      activeBlobUrl = blobUrl;
      const aria = svg.getAttribute('aria-label')?.trim();
      openViewer({
        src: blobUrl,
        alt: aria || zoomLabel,
        heading: aria || document.title,
        originalHref: blobUrl,
      });
    });
    block.append(btn);
  });

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;

    const diagramLink = event.target.closest('figure.comment-diagram a[href]');
    if (diagramLink instanceof HTMLAnchorElement) {
      const sourceImage = diagramLink.querySelector('img');
      if (!(sourceImage instanceof HTMLImageElement)) return;
      event.preventDefault();
      revokeBlob();
      const caption = diagramLink.closest('figure')?.querySelector('figcaption')?.firstChild?.textContent?.trim();
      openViewer({
        src: diagramLink.href,
        alt: sourceImage.alt,
        heading: caption || sourceImage.alt || document.title,
        originalHref: diagramLink.href,
      });
      return;
    }

    const clickedImg = event.target.closest('.project-hero img, .prose img');
    if (clickedImg instanceof HTMLImageElement && !clickedImg.closest('a') && !clickedImg.closest('figure.comment-diagram')) {
      revokeBlob();
      const src = clickedImg.currentSrc || clickedImg.getAttribute('src');
      if (!src) return;
      const caption = clickedImg.closest('figure')?.querySelector('figcaption')?.textContent?.trim();
      openViewer({
        src,
        alt: clickedImg.alt,
        heading: caption || clickedImg.alt || document.title,
        originalHref: src,
      });
    }
  });

  close.addEventListener('click', () => dialog.close());
  zoomOut.addEventListener('click', () => { zoom = Math.max(100, zoom - 25); updateZoom(); });
  zoomIn.addEventListener('click', () => { zoom = Math.min(250, zoom + 25); updateZoom(); });
  zoomReset.addEventListener('click', () => { zoom = 100; updateZoom(); });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    revokeBlob();
    image.removeAttribute('src');
    image.alt = '';
    original.removeAttribute('href');
  });
})();
