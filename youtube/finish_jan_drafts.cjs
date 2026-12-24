#!/usr/bin/env node
/**
 * Finaliza os rascunhos de ep09 (1/01/2027) e ep07 (2/01/2027) às 18:30
 * usando matching[0] (janeiro/2027) e imprime a tabela REAL do YouTube Studio!
 */
const os = require('os');
const path = require('path');

const revDir = path.join(os.homedir(), 'reverse-engineer-video');
const puppeteer = require(require.resolve('puppeteer', { paths: [revDir, path.join(revDir, 'node_modules')] }));

const URL_SHORTS = 'https://studio.youtube.com/channel/UClk9eN3eXQgkYND2QtDY0aw/videos/short';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const DRAFTS = [
  { match: 'JANTAR CHIQUE',    day: '1', slug: 'ep09-jantar-chique' },
  { match: 'PISCINA INFLÁVEL', day: '2', slug: 'ep07-viagem-excursao' },
];

async function main() {
  const b = await puppeteer.launch({
    headless: false,
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    userDataDir: path.join(os.homedir(), '.config/conversa-fiada-yt/chrome-profile'),
    defaultViewport: { width: 1366, height: 900 },
  });
  const p = (await b.pages())[0] || (await b.newPage());
  p.setDefaultTimeout(25000);

  for (const item of DRAFTS) {
    console.log(`\n=== [${item.slug}] -> ${item.day}/01/2027 18:30 ===`);
    await p.goto(URL_SHORTS, { waitUntil: 'networkidle2' }).catch(() => {});
    await sleep(3000);

    const ok = await p.evaluate((needle) => {
      const row = Array.from(document.querySelectorAll('ytcp-video-row')).find(
        (r) => (r.innerText || '').includes(needle) && (r.innerText || '').includes('Rascunho')
      );
      if (!row) return false;
      row.scrollIntoView({ block: 'center' });
      const edit = Array.from(row.querySelectorAll('ytcp-button, button')).find((e) => (e.innerText || '').trim() === 'Editar rascunho');
      if (!edit) return false;
      edit.click();
      return true;
    }, item.match);
    if (!ok) { console.log('  Skip (não encontrado como Rascunho)'); continue; }

    await sleep(2500);
    await p.evaluate(() => document.querySelector('#step-badge-3')?.click());
    await sleep(1200);
    await p.evaluate(() => {
      const e = document.querySelector('#second-container-expand-button');
      if (e) { e.scrollIntoView({ block: 'center' }); e.click(); }
    });
    await sleep(1000);

    const dp = await p.waitForSelector('#datepicker-trigger', { visible: true, timeout: 12000 });
    const before = await p.evaluate(() => document.querySelector('#datepicker-trigger')?.innerText?.trim());
    await dp.click();
    await sleep(1000);

    await p.evaluate((d) => {
      const all = Array.from(document.querySelectorAll('span.calendar-day, .calendar-day'));
      const matching = all.filter((el) => {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return false;
        if (String(el.className || '').includes('disabled') || el.hasAttribute('disabled')) return false;
        return (el.innerText || '').trim() === d;
      });
      if (matching.length) matching[0].click();
    }, item.day);

    await sleep(800);
    const after = await p.evaluate(() => document.querySelector('#datepicker-trigger')?.innerText?.trim());
    console.log(`  Calendário: "${before}" -> "${after}"`);
    if (!((after || '').includes('jan') && (after || '').includes(item.day))) {
      console.log('  [AVISO] Data não confirmou jan/' + item.day);
      continue;
    }

    const ti = await p.$('#time-of-day-container input');
    if (ti) {
      await ti.click({ clickCount: 3 });
      await p.keyboard.down('Meta'); await p.keyboard.press('KeyA'); await p.keyboard.up('Meta');
      await p.keyboard.type('18:30', { delay: 30 });
      await p.keyboard.press('Enter');
      await sleep(700);
    }

    const btnTxt = await p.evaluate(() => (document.querySelector('#done-button')?.innerText || '').trim());
    console.log('  Botão final:', btnTxt);
    await p.evaluate(() => document.querySelector('#done-button')?.click());
    await sleep(3000);
    await p.evaluate(() => document.querySelector('#close-button, ytcp-button#close-button')?.click());
    await sleep(1200);
  }

  console.log('\n=== VERIFICAÇÃO REAL DE TODOS OS SHORTS ===');
  await p.goto(URL_SHORTS, { waitUntil: 'networkidle2' }).catch(() => {});
  await sleep(3000);
  const rows = await p.evaluate(() =>
    Array.from(document.querySelectorAll('ytcp-video-row')).map((r) => ({
      t: r.querySelector('#video-title')?.innerText?.trim(),
      v: r.querySelector('.tablecell-visibility')?.innerText?.replace(/\s+/g, ' ').trim(),
      d: r.querySelector('.tablecell-date')?.innerText?.replace(/\s+/g, ' ').trim(),
    }))
  );
  console.log(`TOTAL VISÍVEL: ${rows.length}`);
  rows.forEach((r, i) => console.log(`${i + 1} | ${r.v} | ${r.d} | ${r.t}`));
  await b.close();
}

main().catch((e) => {
  console.error('[ERRO]', e);
  process.exit(1);
});
