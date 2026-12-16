// Mide cada portada en el navegador para que fit_titles.py coloque el título.
// Uso: (servidor en la raíz del repo) node fit_titles.js <salida> [slug...]
// Guarda por demo y viewport: máscara del objeto 3D (alfa), cajas del HUD, escala del escenario
// y la tinta real del título (sin sombra) a 100px para cada variante de corte de línea.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const BASE = process.env.BASE || 'http://127.0.0.1:8765/propuestas';
const root = path.resolve(__dirname, '..');
const [outDir, ...only] = process.argv.slice(2);
const VPS = { d: [[1440, 900], [1920, 1080], [1366, 768], [1280, 800]], m: [[390, 844], [360, 740], [430, 932]] };
const REFS = { d: 100, m: 60 };
const slugs = fs.readdirSync(root).filter((s) => !s.startsWith('_') && fs.existsSync(`${root}/${s}/index.html`) && (!only.length || only.includes(s))).sort();
fs.mkdirSync(outDir, { recursive: true });

const CAP = `body.cap *{visibility:hidden!important;transition:none!important}html.capbg,html.capbg body,html.capbg .hero{background:transparent!important}
.hero::before{opacity:0!important}.gw1{text-shadow:none!important}.gw1 .sp{display:inline!important}`;

(async () => {
  const br = await chromium.launch();
  const meta = {};
  for (const s of slugs) {
    meta[s] = {};
    for (const mode of ['d', 'm']) {
      meta[s][mode] = [];
      for (const [w, h] of VPS[mode]) {
        const p = await br.newPage({ viewport: { width: w, height: h } });
        const errs = [];
        p.on('pageerror', (e) => errs.push(String(e)));
        p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
        await p.goto(`${BASE}/${s}/index.html`, { waitUntil: 'networkidle' });
        await p.evaluate(() => document.fonts.ready);
        await p.waitForTimeout(2600);
        await p.addStyleTag({ content: CAP });
        const info = await p.evaluate(() => {
          const R = (el) => { const b = el.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; };
          const q = (sel) => [...document.querySelectorAll(sel)].filter((e) => getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width).map(R);
          const hero = document.querySelector('.hero');
          const sg = document.querySelector('.stage').getBoundingClientRect();
          return { hero: R(hero), stage: [sg.left, sg.top], s: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--s')),
            portrait: document.body.classList.contains('portrait'), nsp: document.querySelectorAll('.gw1 .sp').length,
            hud: { logo: q('.logo'), title: q('.title'), social: q('.social'), menu: q('.menu'), rail: q('.rail'), info: q('.info'), scroll: q('.scroll'), cta: q('.cta-card'), tag: q('.tag') } };
        });
        const tag = `${s}-${mode}-${w}x${h}`;
        // máscara del objeto
        await p.evaluate(() => { document.documentElement.classList.add('capbg'); document.body.classList.add('cap'); const f = document.getElementById('fg3d'); f.style.setProperty('visibility', 'visible', 'important'); });
        await p.screenshot({ path: `${outDir}/${tag}-fg.png`, omitBackground: true });
        await p.evaluate(() => document.getElementById('fg3d').style.removeProperty('visibility'));
        // tinta del título, solo en el viewport principal (es lineal en el tamaño)
        const inks = [];
        if (w === VPS[mode][0][0]) {
          const variants = [[]];
          for (let i = 0; i < info.nsp; i++) variants.push([i]);
          for (const brk of variants) for (const align of ['left', 'center']) {
            if (!brk.length && align === 'center') continue;
            const REF = REFS[mode], AT = info.portrait ? [360, -300] : [100, 100];
            const pos = await p.evaluate(([brk, align, REF, AT]) => {
              const g = document.querySelector('.gw1');
              g.style.cssText = `visibility:visible!important;left:${AT[0]}px;top:${AT[1]}px;font-size:${REF}px!important;text-align:${align};translate:0 0`;
              g.querySelectorAll('.sp').forEach((e, i) => e.style.setProperty('display', brk.includes(i) ? 'block' : 'inline', 'important'));
              g.querySelectorAll('*').forEach((e) => e.style.setProperty('visibility', 'visible', 'important'));
              const st = g.parentElement.getBoundingClientRect(); // escenario escalado
              return { stage: [st.left, st.top] };
            }, [brk, align, REF, AT]);
            const file = `${tag}-ink-${brk.join('_') || 'n'}-${align}.png`;
            await p.screenshot({ path: `${outDir}/${file}`, omitBackground: true });
            inks.push({ brk, align, file, at: AT, ref: REF, stage: pos.stage });
          }
        }
        meta[s][mode].push({ vp: [w, h], tag, ...info, inks, errs });
        await p.close();
      }
      process.stdout.write(`${s}:${mode} `);
    }
  }
  fs.writeFileSync(`${outDir}/meta.json`, JSON.stringify(meta));
  await br.close();
})();
