// npm i -D playwright
const { chromium } = require('playwright');
const p = __dirname;                            // affiches/src
const out = require('path').join(p, '..');      // affiches/
(async()=>{
  const b=await chromium.launch();
  for (const [dsf, file] of [[2,'affiche-assomption-gps-2026.png'], [1,'affiche-assomption-gps-2026-web.png']]) {
    const pg=await b.newPage({viewport:{width:1080,height:1524}, deviceScaleFactor:dsf});
    await pg.goto('file://'+p+'/flyer.html');
    await pg.evaluate(()=>document.fonts.ready); await pg.waitForTimeout(500);
    await pg.screenshot({path: out+'/'+file});
    await pg.close();
  }
  const pg=await b.newPage({viewport:{width:1080,height:1524}});
  await pg.goto('file://'+p+'/flyer.html');
  await pg.evaluate(()=>document.fonts.ready); await pg.waitForTimeout(500);
  await pg.pdf({path: out+'/affiche-assomption-gps-2026.pdf', width:'210mm', height:'297mm',
                printBackground:true, pageRanges:'1'});
  await b.close(); console.log('rendu final ok');
})();
