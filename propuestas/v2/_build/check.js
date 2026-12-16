// Verificación con Playwright: consola limpia, aviso visible, sin scroll horizontal,
// formularios que funcionan, previews (1440x900 y 390x844) y capturas completas para la hoja de contactos.
// Uso: node propuestas/v2/_build/check.js <outdir-capturas> [slug ...]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const V2 = path.resolve(__dirname, '..');
const OUT = process.argv[2];
const only = process.argv.slice(3);
const MIME = { '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };

const srv = http.createServer((req, res) => {
  const p = path.join(V2, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  fs.readFile(p, (err, buf) => { if (err) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(buf); });
});

(async () => {
  await new Promise(r => srv.listen(0, r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const slugs = fs.readdirSync(V2).filter(s => fs.existsSync(path.join(V2, s, 'index.html')) && (!only.length || only.includes(s)));
  const browser = await chromium.launch();
  const report = [];
  for (const slug of slugs) {
    for (const vp of [{ w: 1440, h: 900, tag: 'desktop' }, { w: 390, h: 844, tag: 'movil', mobile: true }]) {
      for (const rm of ['no-preference', 'reduce']) {
        if (rm === 'reduce' && vp.tag === 'movil') continue;
        const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: 1, isMobile: !!vp.mobile, hasTouch: !!vp.mobile, reducedMotion: rm });
        const page = await ctx.newPage();
        const errs = [];
        page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(`${m.type()}: ${m.text()}`); });
        page.on('pageerror', e => errs.push('pageerror: ' + e.message));
        page.on('requestfailed', r => errs.push('requestfailed: ' + r.url() + ' ' + (r.failure() || {}).errorText));
        page.on('popup', p => p.close());
        await page.goto(`${base}/${slug}/index.html`, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(rm === 'reduce' ? 400 : 3800);
        const r = { slug, vp: vp.tag, rm, errs };
        r.notice = await page.evaluate(() => { const t = document.body.innerText; return /Propuesta de diseño de ViewportStudio3D/.test(t) && /no es la web oficial de/.test(t); });
        r.overflowX = await page.evaluate((w) => Math.max(document.documentElement.scrollWidth, innerWidth) - w, vp.w);
        if (rm === 'no-preference') await page.screenshot({ path: path.join(V2, slug, `preview-${vp.tag}.png`) });
        else await page.screenshot({ path: path.join(OUT, `${slug}-reduce.png`) });
        // recorrer la página para disparar revelados
        await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight * .5) { scrollTo(0, y); await new Promise(r => setTimeout(r, 140)); } scrollTo(0, document.body.scrollHeight); });
        await page.waitForTimeout(1600);
        r.hiddenRv = await page.evaluate(() => [...document.querySelectorAll('.rv')].filter(el => getComputedStyle(el).opacity < .5).length);
        // formulario
        await page.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
        const kind = await page.evaluate(() => (document.querySelector('[data-form]') || {}).dataset?.form);
        r.form = kind;
        if (kind === 'booking' || kind === 'quote') {
          const f = page.locator('[data-form] form');
          await f.locator('.f-send').scrollIntoViewIfNeeded();
          const diag = await page.evaluate(() => { const s = document.querySelector('[data-form] .f-send'); const b = s.getBoundingClientRect(); const e = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); let a = [], x = e; while (x && a.length < 5) { a.push(x.tagName + '.' + (x.className.baseVal ?? x.className)); x = x.parentElement; } return scrollY + ' ' + Math.round(b.y) + ' ' + a.join('<'); });
          try { await f.locator('.f-send').click({ timeout: 5000 }); } catch (err) { console.log('DIAG', slug, vp.tag, rm, diag); throw err; }
          r.emptyErr = await page.locator('[data-form] .f-err').innerText();
          for (const g of await f.locator('.chips').all()) await g.locator('.chip').first().click();
          await f.locator('[name=nombre]').fill('Marta Prueba');
          if (kind === 'booking') await f.locator('[name=telefono]').fill('612 345 678');
          else { await f.locator('[name=detalle]').fill('Esto es una prueba del formulario.'); await f.locator('[name=extra]').fill('Dato opcional'); }
          await f.locator('.f-send').click();
          await page.waitForTimeout(500);
          r.okVisible = await page.locator('[data-form] .f-ok').isVisible();
          r.sum = (await page.locator('[data-form] .f-sum').innerText()).replace(/\s+/g, ' ').slice(0, 160);
          const wa = page.locator('[data-form] [data-act="wa"]');
          r.wa = (await wa.count()) ? (await wa.getAttribute('href')).slice(0, 60) : null;
          r.tel = await page.locator('[data-form] a[href^="tel:"]').count();
          if (vp.tag === 'desktop' && rm === 'no-preference') await page.locator('[data-form]').screenshot({ path: path.join(OUT, `${slug}-form-ok.png`) });
          await page.locator('[data-form] [data-act="edit"]').click();
          r.editBack = await f.isVisible();
        } else if (kind === 'call') {
          r.tel = await page.locator('[data-form] a[href^="tel:"]').count();
        }
        if (rm === 'no-preference') await page.screenshot({ path: path.join(OUT, `${slug}-${vp.tag}-full.png`), fullPage: true });
        report.push(r);
        await ctx.close();
      }
    }
    console.log(JSON.stringify(report.filter(x => x.slug === slug)));
  }
  await browser.close(); srv.close();
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
  const bad = report.filter(r => r.errs.length || !r.notice || r.overflowX > 0 || r.hiddenRv || (r.form !== 'call' && r.okVisible === false) || !r.form);
  console.log(bad.length ? 'PROBLEMAS: ' + JSON.stringify(bad, null, 1) : 'TODO OK');
})();
