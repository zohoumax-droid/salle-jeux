// npm i -D playwright   (Chromium seul suffit)
const { chromium } = require('playwright');
const here = __dirname;                    // affiches/src
const out = require('path').join(here, '..');  // affiches/

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1400, height: 1980 },
    deviceScaleFactor: 2.5,
  });
  await page.goto('file://' + here + '/affiche.html');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);

  // contrôle : chaque ligne doit rester centrée et dans les marges
  const m = await page.evaluate(() => {
    const r = {};
    for (const el of document.querySelectorAll('.t')) {
      const b = el.getBoundingClientRect();
      const key = el.className.replace('t ', '').trim();
      const cs = getComputedStyle(el);
      // largeur réelle de la ligne de texte
      const rng = document.createRange();
      rng.selectNodeContents(el);
      const tb = rng.getBoundingClientRect();
      r[key] = { top: +b.top.toFixed(1), textW: +tb.width.toFixed(1),
                 left: +tb.left.toFixed(1), right: +tb.right.toFixed(1),
                 bottom: +tb.bottom.toFixed(1), size: cs.fontSize };
    }
    return r;
  });
  console.log(JSON.stringify(m, null, 1));

  await page.screenshot({ path: out + '/affiche-assomption-gps.png', fullPage: false });
  await page.pdf({
    path: out + '/affiche-assomption-gps.pdf',
    width: '297mm', height: '420mm',
    printBackground: true, pageRanges: '1',
  });
  await browser.close();
  console.log('rendu ok');
})();
