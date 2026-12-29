import {BUST_VIEWBOX, CHARACTER_BOX} from '../kit/Character';
import type {ClockHour} from '../kit/character/angle';

export type ExportOptions = {
  filename: string;
  bust: boolean;
  /** Optional solid fill behind the exported character (omit for transparent). */
  backgroundColor?: string | null;
  /** Raster scale multiplier for PNG exports. */
  scale?: number;
};

type ViewBoxRect = {x: number; y: number; w: number; h: number};

const MAX_CANVAS_DIM = 4096;

export const sanitizeFilename = (raw: string): string =>
  raw
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'bobblehead-character';

const getExportBounds = (svg: SVGSVGElement, bust: boolean): ViewBoxRect => {
  const base: ViewBoxRect = bust
    ? {x: BUST_VIEWBOX.x, y: BUST_VIEWBOX.y, w: BUST_VIEWBOX.w, h: BUST_VIEWBOX.h}
    : {x: 0, y: 0, w: CHARACTER_BOX.w, h: CHARACTER_BOX.h};

  try {
    const bb = svg.getBBox();
    // Generous margin accounts for bold outlines (strokeWidth is excluded from getBBox)
    // as well as wide straw hats, pointers, and extreme proportions.
    const pad = 32;
    const minX = Math.min(base.x, Math.floor(bb.x - pad));
    const minY = Math.min(base.y, Math.floor(bb.y - pad));
    const maxX = Math.max(base.x + base.w, Math.ceil(bb.x + bb.width + pad));
    const maxY = bust
      ? base.y + base.h
      : Math.max(base.y + base.h, Math.ceil(bb.y + bb.height + pad));
    return {x: minX, y: minY, w: maxX - minX, h: maxY - minY};
  } catch {
    return base;
  }
};

/** Prefix all id and url(#...) / href="#..." references so exported SVGs can safely coexist in one DOM. */
const namespaceSvgIds = (root: Element, prefix: string) => {
  const idMap = new Map<string, string>();
  const withId = root.querySelectorAll('[id]');
  withId.forEach((el) => {
    const oldId = el.getAttribute('id');
    if (oldId) {
      const nextId = `${prefix}-${oldId}`;
      idMap.set(oldId, nextId);
      el.setAttribute('id', nextId);
    }
  });
  if (idMap.size === 0) return;

  const rewriteRef = (value: string): string =>
    value.replace(/url\(#([^)]+)\)/g, (m, id: string) => {
      const mapped = idMap.get(id);
      return mapped ? `url(#${mapped})` : m;
    });

  const all = root.querySelectorAll('*');
  all.forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      if (attr.value.includes('url(#')) {
        el.setAttribute(attr.name, rewriteRef(attr.value));
      } else if ((attr.name === 'href' || attr.name === 'xlink:href') && attr.value.startsWith('#')) {
        const mapped = idMap.get(attr.value.slice(1));
        if (mapped) el.setAttribute(attr.name, `#${mapped}`);
      }
    }
  });
};

const serializeCleanSvg = (
  svg: SVGSVGElement,
  bust: boolean,
  backgroundColor?: string | null,
  nsPrefix = 'bhs',
): {markup: string; rect: ViewBoxRect} => {
  const rect = getExportBounds(svg, bust);
  const clone = svg.cloneNode(true) as SVGSVGElement;
  namespaceSvgIds(clone, `${nsPrefix}-${Math.random().toString(36).slice(2, 7)}`);
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  clone.setAttribute('viewBox', `${rect.x} ${rect.y} ${rect.w} ${rect.h}`);
  clone.setAttribute('width', String(rect.w));
  clone.setAttribute('height', String(rect.h));
  clone.removeAttribute('style');

  if (backgroundColor) {
    const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bg.setAttribute('x', String(rect.x));
    bg.setAttribute('y', String(rect.y));
    bg.setAttribute('width', String(rect.w));
    bg.setAttribute('height', String(rect.h));
    bg.setAttribute('fill', backgroundColor);
    clone.insertBefore(bg, clone.firstChild);
  }

  const serializer = new XMLSerializer();
  const markup = '<?xml version="1.0" encoding="UTF-8"?>\n' + serializer.serializeToString(clone);
  return {markup, rect};
};

const triggerDownload = (url: string, filename: string) => {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};

export const downloadTextFile = (content: string, filename: string, mime: string) => {
  const blob = new Blob([content], {type: mime});
  const url = URL.createObjectURL(blob);
  triggerDownload(url, filename);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const rasterizeMarkupToPng = (
  markup: string,
  rect: ViewBoxRect,
  requestedScale: number,
  filename: string,
): Promise<void> => {
  const maxDim = Math.max(rect.w, rect.h, 1);
  const safeScale = Math.min(requestedScale, MAX_CANVAS_DIM / maxDim);
  const width = Math.max(1, Math.round(rect.w * safeScale));
  const height = Math.max(1, Math.round(rect.h * safeScale));
  const svgBlob = new Blob([markup], {type: 'image/svg+xml;charset=utf-8'});
  const url = URL.createObjectURL(svgBlob);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('Could not initialize export canvas.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        URL.revokeObjectURL(url);
        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error('Failed to encode PNG image.'));
            return;
          }
          const pngUrl = URL.createObjectURL(blob);
          triggerDownload(pngUrl, filename);
          setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
          resolve();
        }, 'image/png');
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err instanceof Error ? err : new Error('PNG rendering failed.'));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to rasterize SVG image.'));
    };
    img.src = url;
  });
};

export const exportCharacterSvg = (svg: SVGSVGElement, opts: ExportOptions): void => {
  const {markup} = serializeCleanSvg(svg, opts.bust, opts.backgroundColor);
  const name = sanitizeFilename(opts.filename.replace(/\.svg$/i, '')) + '.svg';
  downloadTextFile(markup, name, 'image/svg+xml;charset=utf-8');
};

export const exportCharacterPng = (svg: SVGSVGElement, opts: ExportOptions): Promise<void> => {
  const {markup, rect} = serializeCleanSvg(svg, opts.bust, opts.backgroundColor);
  const name = sanitizeFilename(opts.filename.replace(/\.png$/i, '')) + '.png';
  return rasterizeMarkupToPng(markup, rect, opts.scale ?? 2, name);
};

/** Compose all 12 clock-angle SVG tiles into a single clean 4×3 turnaround sheet SVG. */
const buildTurnaroundSheetMarkup = (
  tiles: {hour: ClockHour; label: string; svg: SVGSVGElement}[],
  bust: boolean,
  title: string,
  backgroundColor: string,
  textColor: string,
): {markup: string; rect: ViewBoxRect} => {
  const cols = 4;
  const rows = 3;
  const padX = 48;
  const padTop = 92;
  const padBottom = 44;
  const gap = 24;
  const cellW = 280;
  const cellH = bust ? 286 : 368;
  const labelH = 34;
  const sheetW = padX * 2 + cols * cellW + (cols - 1) * gap;
  const sheetH = padTop + padBottom + rows * cellH + (rows - 1) * gap;

  const ns = 'http://www.w3.org/2000/svg';
  const root = document.createElementNS(ns, 'svg');
  root.setAttribute('xmlns', ns);
  root.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  root.setAttribute('viewBox', `0 0 ${sheetW} ${sheetH}`);
  root.setAttribute('width', String(sheetW));
  root.setAttribute('height', String(sheetH));

  const bg = document.createElementNS(ns, 'rect');
  bg.setAttribute('width', String(sheetW));
  bg.setAttribute('height', String(sheetH));
  bg.setAttribute('fill', backgroundColor);
  root.appendChild(bg);

  const heading = document.createElementNS(ns, 'text');
  heading.setAttribute('x', String(padX));
  heading.setAttribute('y', '52');
  heading.setAttribute('fill', textColor);
  heading.setAttribute('font-size', '26');
  heading.setAttribute('font-weight', '700');
  heading.setAttribute('font-family', 'Bricolage Grotesque, Plus Jakarta Sans, sans-serif');
  heading.textContent = title;
  root.appendChild(heading);

  const baseBox = bust ? BUST_VIEWBOX : {x: 0, y: 0, w: CHARACTER_BOX.w, h: CHARACTER_BOX.h};
  tiles.forEach((tile, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = padX + col * (cellW + gap);
    const y = padTop + row * (cellH + gap);

    const card = document.createElementNS(ns, 'rect');
    card.setAttribute('x', String(x));
    card.setAttribute('y', String(y));
    card.setAttribute('width', String(cellW));
    card.setAttribute('height', String(cellH));
    card.setAttribute('rx', '14');
    card.setAttribute('fill', textColor === '#FAF2DC' ? 'rgba(38,34,40,0.85)' : 'rgba(250,242,220,0.72)');
    card.setAttribute('stroke', textColor === '#FAF2DC' ? 'rgba(250,242,220,0.2)' : 'rgba(14,11,13,0.16)');
    card.setAttribute('stroke-width', '1.5');
    root.appendChild(card);

    const clone = tile.svg.cloneNode(true) as SVGSVGElement;
    namespaceSvgIds(clone, `ta-h${tile.hour}`);
    clone.removeAttribute('style');
    const padInner = 16;
    const availW = cellW - padInner * 2;
    const availH = cellH - labelH - padInner * 2;
    const ratio = Math.min(availW / baseBox.w, availH / baseBox.h);
    const drawW = baseBox.w * ratio;
    const drawH = baseBox.h * ratio;
    clone.setAttribute('x', String(x + (cellW - drawW) / 2));
    clone.setAttribute('y', String(y + padInner + (availH - drawH) / 2));
    clone.setAttribute('width', String(drawW));
    clone.setAttribute('height', String(drawH));
    clone.setAttribute('viewBox', `${baseBox.x} ${baseBox.y} ${baseBox.w} ${baseBox.h}`);
    root.appendChild(clone);

    const lbl = document.createElementNS(ns, 'text');
    lbl.setAttribute('x', String(x + cellW / 2));
    lbl.setAttribute('y', String(y + cellH - 12));
    lbl.setAttribute('text-anchor', 'middle');
    lbl.setAttribute('fill', textColor);
    lbl.setAttribute('font-size', '13');
    lbl.setAttribute('font-weight', '600');
    lbl.setAttribute('font-family', 'JetBrains Mono, ui-monospace, monospace');
    lbl.textContent = `${tile.hour} · ${tile.label}`;
    root.appendChild(lbl);
  });

  const serializer = new XMLSerializer();
  return {
    markup: '<?xml version="1.0" encoding="UTF-8"?>\n' + serializer.serializeToString(root),
    rect: {x: 0, y: 0, w: sheetW, h: sheetH},
  };
};

export const exportTurnaroundSheetSvg = (
  tiles: {hour: ClockHour; label: string; svg: SVGSVGElement}[],
  opts: {filename: string; bust: boolean; title: string; backgroundColor: string; textColor: string},
): void => {
  const {markup} = buildTurnaroundSheetMarkup(
    tiles,
    opts.bust,
    opts.title,
    opts.backgroundColor,
    opts.textColor,
  );
  const name = sanitizeFilename(opts.filename.replace(/\.svg$/i, '')) + '.svg';
  downloadTextFile(markup, name, 'image/svg+xml;charset=utf-8');
};

export const exportTurnaroundSheetPng = (
  tiles: {hour: ClockHour; label: string; svg: SVGSVGElement}[],
  opts: {filename: string; bust: boolean; title: string; backgroundColor: string; textColor: string; scale?: number},
): Promise<void> => {
  const {markup, rect} = buildTurnaroundSheetMarkup(
    tiles,
    opts.bust,
    opts.title,
    opts.backgroundColor,
    opts.textColor,
  );
  const name = sanitizeFilename(opts.filename.replace(/\.png$/i, '')) + '.png';
  return rasterizeMarkupToPng(markup, rect, opts.scale ?? 2, name);
};

/** Compose 2–6 lineup characters onto one grounded horizontal stage SVG. */
const buildLineupSheetMarkup = (
  members: {id: string; label: string; svg: SVGSVGElement}[],
  opts: {
    title: string;
    backgroundColor: string;
    floorColor?: string;
    textColor: string;
    spacing: number;
    showLabels: boolean;
  },
): {markup: string; rect: ViewBoxRect} => {
  const padX = 56;
  const padTop = 92;
  const padBottom = opts.showLabels ? 64 : 42;
  const figW = 290;
  const figH = Math.round((figW * CHARACTER_BOX.h) / CHARACTER_BOX.w);
  const gap = Math.max(-80, Math.min(120, opts.spacing));
  const totalW = Math.max(
    420,
    padX * 2 + members.length * figW + Math.max(0, members.length - 1) * gap,
  );
  const totalH = padTop + figH + padBottom;
  const groundY = padTop + figH - 18;

  const ns = 'http://www.w3.org/2000/svg';
  const root = document.createElementNS(ns, 'svg');
  root.setAttribute('xmlns', ns);
  root.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  root.setAttribute('viewBox', `0 0 ${totalW} ${totalH}`);
  root.setAttribute('width', String(totalW));
  root.setAttribute('height', String(totalH));

  const bg = document.createElementNS(ns, 'rect');
  bg.setAttribute('width', String(totalW));
  bg.setAttribute('height', String(totalH));
  bg.setAttribute('fill', opts.backgroundColor);
  root.appendChild(bg);

  if (opts.floorColor) {
    const floor = document.createElementNS(ns, 'rect');
    floor.setAttribute('x', '0');
    floor.setAttribute('y', String(groundY - 26));
    floor.setAttribute('width', String(totalW));
    floor.setAttribute('height', String(totalH - (groundY - 26)));
    floor.setAttribute('fill', opts.floorColor);
    root.appendChild(floor);

    const rule = document.createElementNS(ns, 'line');
    rule.setAttribute('x1', '0');
    rule.setAttribute('y1', String(groundY - 26));
    rule.setAttribute('x2', String(totalW));
    rule.setAttribute('y2', String(groundY - 26));
    rule.setAttribute('stroke', opts.textColor === '#FAF2DC' ? 'rgba(250,242,220,0.16)' : 'rgba(14,11,13,0.1)');
    rule.setAttribute('stroke-width', '2');
    root.appendChild(rule);
  }

  const heading = document.createElementNS(ns, 'text');
  heading.setAttribute('x', String(padX));
  heading.setAttribute('y', '52');
  heading.setAttribute('fill', opts.textColor);
  heading.setAttribute('font-size', '26');
  heading.setAttribute('font-weight', '700');
  heading.setAttribute('font-family', 'Bricolage Grotesque, Plus Jakarta Sans, sans-serif');
  heading.textContent = opts.title;
  root.appendChild(heading);

  members.forEach((m, idx) => {
    const x = padX + idx * (figW + gap);
    const clone = m.svg.cloneNode(true) as SVGSVGElement;
    namespaceSvgIds(clone, `lu-${idx}`);
    clone.removeAttribute('style');
    clone.setAttribute('x', String(x));
    clone.setAttribute('y', String(padTop));
    clone.setAttribute('width', String(figW));
    clone.setAttribute('height', String(figH));
    clone.setAttribute('viewBox', `0 0 ${CHARACTER_BOX.w} ${CHARACTER_BOX.h}`);
    root.appendChild(clone);

    if (opts.showLabels) {
      const lbl = document.createElementNS(ns, 'text');
      lbl.setAttribute('x', String(x + figW / 2));
      lbl.setAttribute('y', String(totalH - 22));
      lbl.setAttribute('text-anchor', 'middle');
      lbl.setAttribute('fill', opts.textColor);
      lbl.setAttribute('font-size', '14');
      lbl.setAttribute('font-weight', '600');
      lbl.setAttribute('font-family', 'Plus Jakarta Sans, sans-serif');
      lbl.textContent = m.label;
      root.appendChild(lbl);
    }
  });

  const serializer = new XMLSerializer();
  return {
    markup: '<?xml version="1.0" encoding="UTF-8"?>\n' + serializer.serializeToString(root),
    rect: {x: 0, y: 0, w: totalW, h: totalH},
  };
};

export const exportLineupSheetSvg = (
  members: {id: string; label: string; svg: SVGSVGElement}[],
  opts: {
    filename: string;
    title: string;
    backgroundColor: string;
    floorColor?: string;
    textColor: string;
    spacing: number;
    showLabels: boolean;
  },
): void => {
  const {markup} = buildLineupSheetMarkup(members, opts);
  const name = sanitizeFilename(opts.filename.replace(/\.svg$/i, '')) + '.svg';
  downloadTextFile(markup, name, 'image/svg+xml;charset=utf-8');
};

export const exportLineupSheetPng = (
  members: {id: string; label: string; svg: SVGSVGElement}[],
  opts: {
    filename: string;
    title: string;
    backgroundColor: string;
    floorColor?: string;
    textColor: string;
    spacing: number;
    showLabels: boolean;
    scale?: number;
  },
): Promise<void> => {
  const {markup, rect} = buildLineupSheetMarkup(members, opts);
  const name = sanitizeFilename(opts.filename.replace(/\.png$/i, '')) + '.png';
  return rasterizeMarkupToPng(markup, rect, opts.scale ?? 2, name);
};
