import { chromium } from 'playwright';
import { writeFileSync, readFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, 'figma-screenshots');
mkdirSync(OUT_DIR, { recursive: true });

const BASE_URL = 'http://localhost:5174';

const ROUTES = [
  { name: 'Dashboard',        path: '/' },
  { name: 'Map',              path: '/map' },
  { name: 'Reports',          path: '/reports' },
  { name: 'Missions',         path: '/missions' },
  { name: 'Catalog',          path: '/catalog' },
  { name: 'Atmos AI',         path: '/atmos-ai' },
  { name: 'Notifications',    path: '/notifications' },
  { name: 'Settings',         path: '/settings' },
  { name: 'Comms',            path: '/comms' },
  { name: 'Directory',        path: '/directory' },
];

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });

  const results = [];

  for (const route of ROUTES) {
    console.log(`📸 Screenshotting: ${route.name} (${route.path})`);
    const page = await context.newPage();
    try {
      await page.goto(`${BASE_URL}${route.path}`, { waitUntil: 'networkidle', timeout: 15000 });
      await page.waitForTimeout(1000); // let animations settle

      const filename = `${route.name.replace(/\s+/g, '-').toLowerCase()}.png`;
      const filepath = join(OUT_DIR, filename);
      await page.screenshot({ path: filepath, fullPage: false });

      const base64 = readFileSync(filepath).toString('base64');
      results.push({ name: route.name, filename, base64 });
      console.log(`   ✅ Saved ${filename}`);
    } catch (err) {
      console.error(`   ❌ Failed: ${err.message}`);
    } finally {
      await page.close();
    }
  }

  await browser.close();

  // Write manifest for Figma plugin
  writeFileSync(join(OUT_DIR, 'pages.json'), JSON.stringify(results.map(r => ({ name: r.name, filename: r.filename })), null, 2));
  console.log(`\n✅ Done — ${results.length} screenshots saved to ${OUT_DIR}`);
})();
