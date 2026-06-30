/**
 * Visits each app route with Playwright, extracts a visual DOM tree
 * (bounding rects + computed styles), and saves as JSON.
 */
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, 'figma-dom');
mkdirSync(OUT_DIR, { recursive: true });

const BASE_URL = 'http://localhost:5174';

const ROUTES = [
  { name: 'Dashboard',       path: '/' },
  { name: 'Map',             path: '/map' },
  { name: 'Reports',         path: '/reports' },
  { name: 'Missions',        path: '/missions' },
  { name: 'Catalog',         path: '/catalog' },
  { name: 'Atmos AI',        path: '/atmos-ai' },
  { name: 'Notifications',   path: '/notifications' },
  { name: 'Settings',        path: '/settings' },
  { name: 'Comms',           path: '/comms' },
  { name: 'Directory',       path: '/directory' },
];

/** Run inside browser context — extract visual DOM tree */
function domExtractor() {
  function parseColor(css) {
    if (!css || css === 'transparent') return null;
    const m = css.match(/rgba?\((\d+(?:\.\d+)?),\s*(\d+(?:\.\d+)?),\s*(\d+(?:\.\d+)?)(?:,\s*([\d.]+))?\)/);
    if (!m) return null;
    const a = m[4] !== undefined ? parseFloat(m[4]) : 1;
    if (a === 0) return null;
    return { r: +m[1] / 255, g: +m[2] / 255, b: +m[3] / 255, a };
  }

  function parsePx(v) { return v ? parseFloat(v) || 0 : 0; }

  function mapWeight(w) {
    const n = parseInt(w) || 400;
    if (n <= 300) return 'Light';
    if (n <= 400) return 'Regular';
    if (n <= 500) return 'Medium';
    if (n <= 600) return 'Semi Bold';
    if (n <= 700) return 'Bold';
    return 'Extra Bold';
  }

  function isVisible(rect, st) {
    return rect.width > 1 && rect.height > 1
      && st.display !== 'none'
      && st.visibility !== 'hidden'
      && parseFloat(st.opacity) > 0.05;
  }

  function getDirectText(el) {
    let t = '';
    for (const n of el.childNodes) {
      if (n.nodeType === 3) t += n.textContent;
    }
    return t.replace(/\s+/g, ' ').trim();
  }

  const W = window.innerWidth, H = window.innerHeight;

  function extract(el, depth = 0) {
    if (depth > 14) return null;
    if (el.nodeType !== 1) return null;

    const tag = el.tagName.toLowerCase();
    // Skip invisible containers
    if (['script', 'style', 'noscript', 'head', 'meta', 'link'].includes(tag)) return null;

    const rect = el.getBoundingClientRect();
    const st = window.getComputedStyle(el);

    if (!isVisible(rect, st)) return null;
    // Skip elements fully outside viewport
    if (rect.bottom < 0 || rect.top > H || rect.right < 0 || rect.left > W) return null;

    const bg = parseColor(st.backgroundColor);
    const borderW = parsePx(st.borderWidth);
    const borderColor = borderW > 0 && st.borderStyle !== 'none' ? parseColor(st.borderColor) : null;
    const shadow = st.boxShadow !== 'none' ? st.boxShadow : null;
    const opacity = parseFloat(st.opacity);

    const radius = [
      parsePx(st.borderTopLeftRadius),
      parsePx(st.borderTopRightRadius),
      parsePx(st.borderBottomRightRadius),
      parsePx(st.borderBottomLeftRadius),
    ];

    const directText = getDirectText(el);
    const isImg = tag === 'img';
    const isSvg = tag === 'svg';
    const isButton = tag === 'button' || st.cursor === 'pointer';

    // Only include nodes with visible characteristics or text
    const hasVisuals = bg || borderColor || shadow || directText || isImg || isSvg;
    if (!hasVisuals && !isButton && depth > 3) {
      // Still recurse into children
      const kids = [];
      for (const child of el.children) {
        const c = extract(child, depth + 1);
        if (c) kids.push(c);
      }
      return kids.length === 1 ? kids[0] : kids.length > 1 ? { _flatten: kids } : null;
    }

    const node = {
      tag,
      x: Math.round(rect.left),
      y: Math.round(rect.top),
      w: Math.round(rect.width),
      h: Math.round(rect.height),
      bg,
      borderColor,
      borderW: borderW || null,
      borderStyle: borderColor ? st.borderStyle : null,
      radius,
      shadow,
      opacity: opacity < 1 ? opacity : null,
      clip: st.overflow === 'hidden' || st.overflow === 'clip' || st.overflow === 'scroll',
      children: [],
    };

    if (directText) {
      node.text = directText;
      node.textColor = parseColor(st.color) || { r: 0, g: 0, b: 0, a: 1 };
      node.fontSize = parsePx(st.fontSize);
      node.fontWeight = mapWeight(st.fontWeight);
      node.fontFamily = st.fontFamily.split(',')[0].replace(/['"]/g, '').trim();
      node.lineHeight = st.lineHeight !== 'normal' ? parsePx(st.lineHeight) : parsePx(st.fontSize) * 1.2;
      node.letterSpacing = parsePx(st.letterSpacing);
      node.textAlign = st.textAlign;
      node.textDecoration = st.textDecoration.includes('underline') ? 'UNDERLINE' : 'NONE';
    }

    if (isImg) {
      node.imgSrc = el.src;
      return node;
    }
    if (isSvg) {
      node.isSvg = true;
      // Use explicit width/height from inline style or attributes (Lucide icons set these)
      const inlineW = parsePx(el.style.width) || parsePx(el.getAttribute('width'));
      const inlineH = parsePx(el.style.height) || parsePx(el.getAttribute('height'));
      if (inlineW > 0) node.w = Math.round(inlineW);
      if (inlineH > 0) node.h = Math.round(inlineH);
      // Store stroke/fill color for the placeholder
      const firstPath = el.querySelector('path, circle, line, polyline, rect, polygon');
      if (firstPath) {
        const pathSt = window.getComputedStyle(firstPath);
        node.svgColor = parseColor(pathSt.stroke) || parseColor(pathSt.fill);
      }
      return node;
    }

    for (const child of el.children) {
      const c = extract(child, depth + 1);
      if (!c) continue;
      if (c._flatten) node.children.push(...c._flatten);
      else node.children.push(c);
    }

    return node;
  }

  return extract(document.body);
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });

  const manifest = [];

  for (const route of ROUTES) {
    console.log(`🔍 Extracting DOM: ${route.name} (${route.path})`);
    const page = await context.newPage();
    try {
      await page.goto(`${BASE_URL}${route.path}`, { waitUntil: 'networkidle', timeout: 15000 });
      await page.waitForTimeout(1200);

      const tree = await page.evaluate(domExtractor);
      const filename = `${route.name.replace(/\s+/g, '-').toLowerCase()}.json`;
      writeFileSync(join(OUT_DIR, filename), JSON.stringify(tree, null, 2));
      manifest.push({ name: route.name, filename });
      console.log(`   ✅ Saved ${filename}`);
    } catch (err) {
      console.error(`   ❌ ${route.name}: ${err.message}`);
    } finally {
      await page.close();
    }
  }

  writeFileSync(join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2));
  await browser.close();
  console.log(`\n✅ DOM extraction complete — ${manifest.length} pages saved to ${OUT_DIR}`);
})();
