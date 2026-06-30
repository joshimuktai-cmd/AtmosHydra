/**
 * Builds a Figma plugin that recreates each app page as fully editable
 * Figma frames, text nodes, and rectangles from the extracted DOM JSON.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DOM_DIR   = join(__dirname, 'figma-dom');
const PLUGIN_DIR = join(__dirname, 'figma-editable-plugin');
mkdirSync(PLUGIN_DIR, { recursive: true });

const manifest_pages = JSON.parse(readFileSync(join(DOM_DIR, 'manifest.json'), 'utf8'));

// Load and sanitize all page trees
function sanitizeNode(node) {
  if (!node) return null;

  // Handle _flatten wrapper objects from DOM extraction
  if (node._flatten) {
    const flat = [];
    for (const child of node._flatten) {
      const s = sanitizeNode(child);
      if (!s) continue;
      if (s._flatten) flat.push(...s._flatten);
      else flat.push(s);
    }
    return { _flatten: flat };
  }

  // Strip SVG markup strings (we create rect placeholders anyway)
  delete node.svgStr;

  // Sanitize text
  if (node.text) {
    node.text = node.text
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
      .slice(0, 200);
  }

  // Recursively sanitize children, flattening any _flatten wrappers
  if (node.children) {
    const newChildren = [];
    for (const child of node.children) {
      const s = sanitizeNode(child);
      if (!s) continue;
      if (s._flatten) newChildren.push(...s._flatten);
      else newChildren.push(s);
    }
    node.children = newChildren;
  }
  return node;
}

const pages = manifest_pages.map(({ name, filename }) => ({
  name,
  tree: sanitizeNode(JSON.parse(readFileSync(join(DOM_DIR, filename), 'utf8'))),
}));

console.log(`📦 Bundling ${pages.length} pages into editable Figma plugin...`);

// ── manifest.json ────────────────────────────────────────────────────────────
writeFileSync(join(PLUGIN_DIR, 'manifest.json'), JSON.stringify({
  name: "EDGE Atmos — Editable Designs",
  id: "atmos-editable-designs",
  api: "1.0.0",
  main: "code.js",
  ui: "ui.html",
  editorType: ["figma"],
}, null, 2));

// ── ui.html ──────────────────────────────────────────────────────────────────
writeFileSync(join(PLUGIN_DIR, 'ui.html'), `<!DOCTYPE html>
<html>
<head>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, sans-serif; background: #1e1e1e; color: #fff; padding: 20px; }
  h3  { font-size: 14px; font-weight: 600; margin-bottom: 6px; }
  p   { font-size: 12px; color: #888; margin-bottom: 16px; line-height: 1.5; }
  button { width: 100%; padding: 10px; background: #7c5cfc; color: #fff; border: none;
           border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; }
  button:hover { background: #6a4de0; }
  button:disabled { background: #444; cursor: not-allowed; }
  #bar-wrap { margin-top: 14px; background: #333; border-radius: 4px; overflow: hidden; display: none; }
  #bar  { height: 6px; background: #7c5cfc; width: 0%; transition: width .3s; }
  #msg  { margin-top: 10px; font-size: 11px; color: #9ef; min-height: 16px; }
</style>
</head>
<body>
  <h3>EDGE Atmos — Editable Designs</h3>
  <p>Recreates ${pages.length} screens as fully editable Figma layers — frames, text nodes, rectangles — no images.</p>
  <button id="btn">Import ${pages.length} Editable Screens</button>
  <div id="bar-wrap"><div id="bar"></div></div>
  <div id="msg"></div>
<script>
  const btn = document.getElementById('btn');
  const bar = document.getElementById('bar');
  const barWrap = document.getElementById('bar-wrap');
  const msg = document.getElementById('msg');
  const TOTAL = ${pages.length};

  btn.addEventListener('click', () => {
    btn.disabled = true;
    barWrap.style.display = 'block';
    msg.textContent = 'Starting…';
    parent.postMessage({ pluginMessage: { type: 'import' } }, '*');
  });

  window.onmessage = (e) => {
    const m = e.data.pluginMessage;
    if (!m) return;
    if (m.type === 'progress') {
      bar.style.width = ((m.index / TOTAL) * 100) + '%';
      msg.textContent = m.text;
    }
    if (m.type === 'done') {
      bar.style.width = '100%';
      msg.textContent = '✅ ' + m.text;
      btn.textContent = 'Done!';
    }
    if (m.type === 'error') {
      msg.textContent = '❌ ' + m.text;
      btn.disabled = false;
    }
  };
</script>
</body>
</html>`);

// ── code.js — written as a file to avoid template literal issues ─────────────
const pagesJson = JSON.stringify(pages);

const codeJs = '// EDGE Atmos — Editable Designs plugin (auto-generated)\n'
+ 'figma.showUI(__html__, { width: 400, height: 220 });\n\n'
+ 'var PAGES = ' + pagesJson + ';\n\n'
+ String.raw`
var LOADED_FONTS = {};
var FONT_FAMILY_MAP = {
  'Figtree': 'Figtree', 'Inter': 'Inter', 'system-ui': 'Inter',
  '-apple-system': 'Inter', 'BlinkMacSystemFont': 'Inter', 'Segoe UI': 'Inter',
  'Helvetica Neue': 'Inter', 'Arial': 'Inter', 'Roboto': 'Roboto',
  'sans-serif': 'Inter', 'monospace': 'Roboto Mono'
};

function mapFamily(css) {
  var clean = (css || 'Inter').split(',')[0].replace(/['"]/g, '').trim();
  return FONT_FAMILY_MAP[clean] || 'Inter';
}

var FALLBACK = { family: 'Inter', style: 'Regular' };

async function loadFont(family, style) {
  var key = family + ':' + style;
  if (LOADED_FONTS[key]) return { family: family, style: style };
  try {
    await figma.loadFontAsync({ family: family, style: style });
    LOADED_FONTS[key] = true;
    return { family: family, style: style };
  } catch (e1) {
    try {
      await figma.loadFontAsync({ family: family, style: 'Regular' });
      LOADED_FONTS[family + ':Regular'] = true;
      return { family: family, style: 'Regular' };
    } catch (e2) {
      if (!LOADED_FONTS['Inter:Regular']) {
        await figma.loadFontAsync(FALLBACK);
        LOADED_FONTS['Inter:Regular'] = true;
      }
      return FALLBACK;
    }
  }
}

async function preloadFonts() {
  var fonts = [
    { family: 'Figtree', style: 'Regular' }, { family: 'Figtree', style: 'Medium' },
    { family: 'Figtree', style: 'Semi Bold' }, { family: 'Figtree', style: 'Bold' },
    { family: 'Inter', style: 'Regular' }, { family: 'Inter', style: 'Medium' },
    { family: 'Inter', style: 'Semi Bold' }, { family: 'Inter', style: 'Bold' }
  ];
  for (var fi = 0; fi < fonts.length; fi++) {
    try { await figma.loadFontAsync(fonts[fi]); LOADED_FONTS[fonts[fi].family + ':' + fonts[fi].style] = true; } catch(e) {}
  }
}

function makeSolid(color) {
  if (!color) return [];
  var a = color.a != null ? color.a : 1;
  return [{ type: 'SOLID', color: { r: color.r, g: color.g, b: color.b }, opacity: a }];
}

function applyRadius(node, radii) {
  if (!radii) return;
  if (radii[0] === radii[1] && radii[1] === radii[2] && radii[2] === radii[3]) {
    node.cornerRadius = radii[0];
  } else {
    try {
      node.topLeftRadius = radii[0];
      node.topRightRadius = radii[1];
      node.bottomRightRadius = radii[2];
      node.bottomLeftRadius = radii[3];
    } catch(e) { node.cornerRadius = radii[0]; }
  }
}

async function createNode(data, parent, ox, oy) {
  if (!data) return;
  var w = Math.max(Math.round(data.w || 0), 1);
  var h = Math.max(Math.round(data.h || 0), 1);
  if (w <= 0 || h <= 0) return;
  var x = Math.round((data.x || 0) - ox);
  var y = Math.round((data.y || 0) - oy);

  // SVG placeholder — render as small rounded icon rect with actual color
  if (data.isSvg) {
    // Skip very large SVGs that are likely decorative/background noise
    if (w > 80 || h > 80) return;
    var rect = figma.createRectangle();
    rect.name = 'icon';
    rect.resize(w, h);
    var svgFill = data.svgColor ? makeSolid(data.svgColor) : data.bg ? makeSolid(data.bg) : [{ type: 'SOLID', color: { r: 0.38, g: 0.45, b: 0.95 }, opacity: 0.5 }];
    rect.fills = svgFill;
    rect.cornerRadius = Math.min(w, h) > 16 ? 4 : 2;
    parent.appendChild(rect);
    rect.x = x; rect.y = y;
    return;
  }

  // Pure text leaf
  var isLeafText = data.text && !data.bg && !data.borderColor && (!data.children || data.children.length === 0);
  if (isLeafText) {
    try {
      var fam = mapFamily(data.fontFamily);
      var sty = data.fontWeight || 'Regular';
      var resolved = await loadFont(fam, sty);
      var t = figma.createText();
      t.fontName = resolved;
      t.fontSize = data.fontSize || 14;
      t.characters = data.text || ' ';
      t.name = (data.text || '').slice(0, 50);
      t.fills = makeSolid(data.textColor);
      var ta = (data.textAlign || 'left').toLowerCase();
      t.textAlignHorizontal = ta === 'center' ? 'CENTER' : ta === 'right' ? 'RIGHT' : 'LEFT';
      if (data.letterSpacing) t.letterSpacing = { value: data.letterSpacing, unit: 'PIXELS' };
      if (data.lineHeight && data.lineHeight > 0) t.lineHeight = { value: data.lineHeight, unit: 'PIXELS' };
      parent.appendChild(t);
      t.x = x; t.y = y;
      try { t.resize(w, Math.max(Math.round((data.fontSize || 14) * 1.5), h)); } catch(re) {}
    } catch(e) {}
    return;
  }

  // Frame / container
  var frame = figma.createFrame();
  frame.name = data.text ? (data.text).slice(0, 40) : (data.tag || 'frame');
  frame.resize(w, h);
  frame.x = x; frame.y = y;
  frame.clipsContent = data.clip ? true : false;
  frame.fills = data.bg ? makeSolid(data.bg) : [];
  if (data.opacity != null && data.opacity < 1) frame.opacity = data.opacity;

  if (data.borderColor && data.borderW) {
    frame.strokes = makeSolid(data.borderColor);
    frame.strokeWeight = data.borderW;
    frame.strokeAlign = 'INSIDE';
  }
  applyRadius(frame, data.radius);
  parent.appendChild(frame);

  // Inline text as child
  if (data.text) {
    try {
      var fam2 = mapFamily(data.fontFamily);
      var sty2 = data.fontWeight || 'Regular';
      var resolved2 = await loadFont(fam2, sty2);
      var t2 = figma.createText();
      t2.fontName = resolved2;
      t2.fontSize = data.fontSize || 14;
      t2.characters = data.text || ' ';
      t2.name = (data.text || '').slice(0, 40);
      t2.fills = makeSolid(data.textColor);
      var ta2 = (data.textAlign || 'left').toLowerCase();
      t2.textAlignHorizontal = ta2 === 'center' ? 'CENTER' : ta2 === 'right' ? 'RIGHT' : 'LEFT';
      if (data.letterSpacing) t2.letterSpacing = { value: data.letterSpacing, unit: 'PIXELS' };
      frame.appendChild(t2);
      t2.x = 0; t2.y = 0;
      try { t2.resize(w, Math.max(Math.round((data.fontSize || 14) * 1.5), h)); } catch(re) {}
    } catch(e) {}
  }

  // Recurse children
  var kids = data.children || [];
  for (var ci = 0; ci < kids.length; ci++) {
    await createNode(kids[ci], frame, data.x || 0, data.y || 0);
  }
}

figma.ui.onmessage = async function(msg) {
  if (msg.type !== 'import') return;
  try {
    figma.ui.postMessage({ type: 'progress', index: 0, text: 'Pre-loading fonts...' });
    await preloadFonts();

    for (var i = 0; i < PAGES.length; i++) {
      var pd = PAGES[i];
      figma.ui.postMessage({ type: 'progress', index: i, text: 'Building: ' + pd.name + ' (' + (i+1) + '/' + PAGES.length + ')' });

      var page = null;
      for (var pi = 0; pi < figma.root.children.length; pi++) {
        if (figma.root.children[pi].name === pd.name) { page = figma.root.children[pi]; break; }
      }
      if (!page) {
        page = figma.createPage();
        page.name = pd.name;
      }
      figma.currentPage = page;

      // Clear old content
      var oldKids = page.children.slice();
      for (var oi = 0; oi < oldKids.length; oi++) oldKids[oi].remove();

      // Root frame 1440x900
      var root = figma.createFrame();
      root.name = pd.name;
      root.resize(1440, 900);
      root.x = 0; root.y = 0;
      root.clipsContent = true;
      root.fills = [{ type: 'SOLID', color: { r: 0.07, g: 0.07, b: 0.07 } }];

      var tree = pd.tree;
      if (tree) {
        var ox = tree.x || 0;
        var oy = tree.y || 0;
        var treeKids = tree.children || [];
        for (var ti = 0; ti < treeKids.length; ti++) {
          await createNode(treeKids[ti], root, ox, oy);
        }
      }
      figma.viewport.scrollAndZoomIntoView([root]);
    }
    figma.ui.postMessage({ type: 'done', text: 'Imported ' + PAGES.length + ' editable screens!' });
  } catch (err) {
    figma.notify('Error: ' + String(err), { error: true });
    figma.ui.postMessage({ type: 'error', text: String(err) });
  }
};
`;

writeFileSync(join(PLUGIN_DIR, 'code.js'), codeJs);

const sizeMB = (Buffer.byteLength(codeJs, 'utf8') / 1024 / 1024).toFixed(2);
console.log(`\n✅ Editable Figma plugin written to: ${PLUGIN_DIR}`);
console.log(`   code.js size: ${sizeMB} MB`);
console.log(`\n📌 To use:`);
console.log(`   1. Figma → Plugins → Development → Import plugin from manifest`);
console.log(`   2. Select: ${PLUGIN_DIR}/manifest.json`);
console.log(`   3. Open your EDGE_Atmos file and run: "EDGE Atmos — Editable Designs"`);
console.log(`   4. Click "Import Editable Screens"`);
