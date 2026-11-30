// Objective measures of a rendered page. Paste the whole file into a browser
// evaluate call (Playwright `browser_evaluate`, DevTools console, etc.); it returns
// a JSON-serialisable object. Measures the current viewport only.
() => {
  const vw = innerWidth, vh = innerHeight;

  // sRGB -> relative luminance (WCAG 2.x)
  // any CSS colour (rgb, oklch, color(), ...) -> sRGB bytes, via a 1x1 canvas
  const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const cache = new Map();
  const parse = (c) => {
    if (!c || c === 'transparent') return null;
    if (cache.has(c)) return cache.get(c);
    ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = '#000'; ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    const out = { r, g, b, a: a / 255 };
    cache.set(c, out);
    return out;
  };
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const lum = ({ r, g, b }) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  // rough chroma: spread between channels, 0..1
  const chroma = ({ r, g, b }) => (Math.max(r, g, b) - Math.min(r, g, b)) / 255;

  const bgOf = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const c = parse(getComputedStyle(e).backgroundColor);
      if (c && c.a > 0.5) return c;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < vh && r.left < vw &&
      s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05;
  };

  // text elements: elements with their own non-empty text
  const texts = [...document.querySelectorAll('body *')].filter((el) =>
    visible(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));

  const sizes = new Map(), families = new Set(), textColours = new Set(), saturated = new Set();
  let lowContrast = 0, minContrast = Infinity, largest = { size: 0, text: '' };
  for (const el of texts) {
    const s = getComputedStyle(el);
    const size = Math.round(parseFloat(s.fontSize));
    sizes.set(size, (sizes.get(size) || 0) + 1);
    families.add(s.fontFamily.split(',')[0].trim().replace(/["']/g, ''));
    if (size > largest.size) largest = { size, text: el.textContent.trim().slice(0, 40) };
    const fg = parse(s.color); if (!fg) continue;
    textColours.add(`${fg.r},${fg.g},${fg.b}`);
    if (chroma(fg) > 0.25) saturated.add(`${fg.r},${fg.g},${fg.b}`);
    const cr = ratio(fg, bgOf(el));
    minContrast = Math.min(minContrast, cr);
    const large = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700);
    if (cr < (large ? 3 : 4.5)) lowContrast++;
  }

  const all = [...document.querySelectorAll('body *')].filter(visible);
  const surfaces = new Set(), saturatedFills = new Set();
  const spacing = new Set();
  for (const el of all) {
    const s = getComputedStyle(el);
    const bg = parse(s.backgroundColor);
    if (bg && bg.a > 0.5) {
      surfaces.add(`${bg.r},${bg.g},${bg.b}`);
      if (chroma(bg) > 0.25) saturatedFills.add(`${bg.r},${bg.g},${bg.b}`);
    }
    for (const p of ['paddingTop', 'paddingLeft', 'marginTop', 'marginBottom', 'rowGap', 'columnGap']) {
      const v = parseFloat(s[p]);
      if (v > 0) spacing.add(Math.round(v));
    }
  }

  const controls = [...document.querySelectorAll('a,button,input,select,textarea,[role=button],[tabindex]')].filter(visible);
  const smallTargets = controls.filter((el) => { const r = el.getBoundingClientRect(); return r.width < 24 || r.height < 24; }).length;

  return {
    viewport: `${vw}x${vh}`,
    textElements: texts.length,
    fontSizes: Object.fromEntries([...sizes].sort((a, b) => b[0] - a[0])),
    distinctFontSizes: sizes.size,
    fontFamilies: [...families],
    largestText: largest,
    largestToBodyRatio: +(largest.size / ([...sizes].sort((a, b) => b[1] - a[1])[0]?.[0] || 1)).toFixed(2),
    distinctTextColours: textColours.size,
    saturatedColours: new Set([...saturated, ...saturatedFills]).size,
    distinctSurfaces: surfaces.size,
    minTextContrast: +minContrast.toFixed(2),
    textBelowWcagAA: lowContrast,
    controls: controls.length,
    controlsUnder24px: smallTargets,
    distinctSpacingValues: spacing.size,
  };
}
