// usage: node qa.js <tab,tab> <width,width> [dark]
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = '/tmp/claude-0/-home-claude/5082e021-0a56-589d-87ef-0f6377a74c38/scratchpad';
const tabsArg = (process.argv[2] || 'start').split(',');
const widths = (process.argv[3] || '1100,390').split(',').map(Number);
const dark = process.argv[4] === 'dark';
fs.mkdirSync(BASE + '/qa', { recursive: true });
(async () => {
  const b = await chromium.launch();
  for (const w of widths) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: dark ? 'dark' : 'light' });
    const pg = await ctx.newPage();
    const errs = [];
    pg.on('pageerror', e => errs.push('pageerror: ' + e.message));
    pg.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
    await pg.goto('file://' + BASE + '/first-six-weeks.html');
    for (const tab of tabsArg) {
      await pg.click('.tabs a[data-tab="' + tab + '"]');
      await pg.addStyleTag({content: '.topbar{position:static !important}'}); await pg.waitForTimeout(200);
      const ow = await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      const ids = await pg.$$eval('section[data-tab]', els => els.filter(e => !e.hidden).map(e => e.id));
      console.log(`w=${w} tab=${tab} overflow=${ow} sections=${ids.join(',')}`);
      // elements wider than viewport
      const wide = await pg.evaluate(() => { const vw = document.documentElement.clientWidth; const out = []; document.querySelectorAll('section:not([hidden]) *').forEach(e => { const r = e.getBoundingClientRect(); if (r.width > 0 && (r.right > vw + 1 || r.left < -1) && !e.closest('.scroller,.tabs')) out.push((e.id || e.className || e.tagName).toString().slice(0, 30) + ':' + Math.round(r.right)); }); return out.slice(0, 6); });
      if (wide.length) console.log('  wide elements:', wide.join(' | '));
      for (const id of ids) {
        const el = await pg.$('#' + id);
        await el.screenshot({ path: `${BASE}/qa/${dark ? 'd' : 'l'}${w}-${id}.png` });
      }
    }
    console.log(`w=${w} errors: ${errs.length ? errs.join(' | ') : 'none'}`);
    await ctx.close();
  }
  await b.close();
})();
