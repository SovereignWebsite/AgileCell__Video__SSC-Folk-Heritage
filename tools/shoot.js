// Take frames of a lab scene in headless Chromium, from this cell's own site.
//   node tools/site_build.mjs && node .github/ci/build.mjs        (writes _site)
//   python3 -m http.server <port> -d _site &                        (serve it)
//   node tools/shoot.js <scene id> <out folder> <t1,t2,...> [portrait|landscape] [port, default 8770]
// Adapted from Site__Agent__Studio site/productions/_build/shoot.js (Apache-2.0). Prints the lab status and any errors.
const { chromium } = require('playwright');
(async () => {
  const [id, out, ts, mode = 'landscape', port = '8770'] = process.argv.slice(2);
  const portrait = mode === 'portrait';
  require('fs').mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1320, height: portrait ? 1500 : 900 } }); const errs = [];
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', (e) => errs.push('PAGE ' + e.message));
  p.on('response', (r) => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  await p.goto(`http://localhost:${port}/blocks/?scene=${id}${portrait ? '&portrait=1' : ''}`); await p.waitForSelector('[data-lab][data-ready]', { timeout: 30000 });
  console.log('status:', await p.textContent('[data-role=status]'));
  for (const t of ts.split(',')) { await p.evaluate((x) => window.__seek(+x), t); await p.waitForTimeout(150); await p.locator('canvas').screenshot({ path: `${out}/${id}-${portrait ? 'p-' : ''}${t}.png` }); }
  console.log('errors:', JSON.stringify(errs)); await b.close();
})();
