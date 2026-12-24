#!/usr/bin/env node
/**
 * Agenda os 3 rascunhos restantes (ep04->29, ep11->30, ep05->31) clicando direto
 * no dia do calendário do YouTube Studio, e depois corrige os 4 de 24/12 via URL direta!
 */
const os = require('os');
const path = require('path');

const revDir = path.join(os.homedir(), 'reverse-engineer-video');
const puppeteer = require(require.resolve('puppeteer', { paths: [revDir, path.join(revDir, 'node_modules')] }));

const CHANNEL_SHORTS_URL = 'https://studio.youtube.com/channel/UClk9eN3eXQgkYND2QtDY0aw/videos/short';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const DRAFTS = [
  { match: 'SARADO em 7 dias',   day: '29', slug: 'ep04-academia-primeira-vez' },
  { match: 'VIROU SÍNDICO',      day: '30', slug: 'ep11-eleicao-sindico' },
  { match: 'BATALHA DE KARAOKÊ', day: '31', slug: 'ep05-karaoke-madrugada' },
];

const RESCHED = [
  { id: 'KvNJ72gFggs', day: '25', slug: 'ep10-churrasco-vegano' },
  { id: 'xt1SrrqFMEM', day: '26', slug: 'ep03-pix-de-um-centavo' },
  { id: 'YrdzDVWjUZs', day: '27', slug: 'ep08-influenciador-por-1-dia' },
  { id: 'ELSKMqOVBOM', day: '28', slug: 'ep06-bolo-de-pote-mafia' },
];

async function pickCalendarDay(p, dayStr) {
  const dp = await p.waitForSelector('#datepicker-trigger', { visible: true, timeout: 12000 });
  const before = await p.evaluate(() => document.querySelector('#datepicker-trigger')?.innerText?.trim());
  await dp.click();
  await sleep(900);

  const picked = await p.evaluate((d) => {
    const all = Array.from(document.querySelectorAll('span.calendar-day, .calendar-day'));
    const matching = all.filter((el) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return false;
      if (String(el.className || '').includes('disabled') || el.hasAttribute('disabled')) return false;
      return (el.innerText || '').trim() === d;
    });
    if (!matching.length) return { ok: false, total: all.length };
    const target = matching[matching.length - 1];
    target.click();
    return { ok: true, count: matching.length };
  }, dayStr);

  await sleep(800);
  const after = await p.evaluate(() => document.querySelector('#datepicker-trigger')?.innerText?.trim());
  console.log(`  Calendário: "${before}" -> "${after}" (${JSON.stringify(picked)})`);
  return (after || '').includes(dayStr);
}

async function setTime1800(p) {
  const ti = await p.$('#time-of-day-container input');
  if (!ti) return;
  await ti.click({ clickCount: 3 });
  await p.keyboard.down('Meta'); await p.keyboard.press('KeyA'); await p.keyboard.up('Meta');
  await p.keyboard.type('18:00', { delay: 30 });
  await p.keyboard.press('Enter');
  await sleep(600);
}

async function main() {
  const b = await puppeteer.launch({
    headless: false,
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    userDataDir: path.join(os.homedir(), '.config/conversa-fiada-yt/chrome-profile'),
    defaultViewport: { width: 1366, height: 900 },
  });
  const p = (await b.pages())[0] || (await b.newPage());
  p.setDefaultTimeout(25000);

  // 1) Agenda os 3 rascunhos (29, 30, 31)
  for (const item of DRAFTS) {
    console.log(`\n=== DRAFT [${item.slug}] -> ${item.day}/12/2026 18:00 ===`);
    await p.goto(CHANNEL_SHORTS_URL, { waitUntil: 'networkidle2' }).catch(() => {});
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
    if (!ok) { console.log('  Skip (não é mais rascunho)'); continue; }
    await sleep(2500);
    await p.evaluate(() => document.querySelector('#step-badge-3')?.click());
    await sleep(1200);
    await p.evaluate(() => document.querySelector('#second-container-expand-button')?.click());
    await sleep(900);
    const dateOk = await pickCalendarDay(p, item.day);
    if (!dateOk) { console.log('  [AVISO] Data não mudou!'); continue; }
    await setTime1800(p);
    console.log('  Botão final:', await p.evaluate(() => (document.querySelector('#done-button')?.innerText || '').trim()));
    await p.evaluate(() => document.querySelector('#done-button')?.click());
    await sleep(3000);
    await p.evaluate(() => document.querySelector('#close-button, ytcp-button#close-button')?.click());
    await sleep(1200);
  }

  // 2) Reagenda os 4 de 24/12 via URL direta (25, 26, 27, 28)
  for (const item of RESCHED) {
    console.log(`\n=== RESCHED [${item.slug}] (${item.id}) -> ${item.day}/12/2026 18:00 ===`);
    await p.goto(`https://studio.youtube.com/video/${item.id}/edit`, { waitUntil: 'networkidle2' }).catch(() => {});
    await sleep(3000);
    try {
      const sb = await p.waitForSelector('ytcp-video-metadata-visibility #select-button, #select-button', { visible: true, timeout: 10000 });
      await sb.evaluate((e) => e.scrollIntoView({ block: 'center' }));
      await sleep(400);
      await sb.click();
      await sleep(1200);
      const hasDp = await p.$('#datepicker-trigger');
      if (!hasDp) {
        await p.evaluate(() => document.querySelector('#second-container-expand-button')?.click());
        await sleep(900);
      }
      const dateOk = await pickCalendarDay(p, item.day);
      if (!dateOk) { console.log('  [AVISO] Data não mudou!'); continue; }
      await setTime1800(p);
      await p.evaluate(() => {
        const b1 = document.querySelector('#save-button, #done-button');
        if (b1 && !b1.hasAttribute('disabled')) b1.click();
      });
      await sleep(1200);
      await p.evaluate(() => {
        const b2 = document.querySelector('#save, ytcp-button#save');
        if (b2 && !b2.hasAttribute('disabled')) b2.click();
      });
      await sleep(2500);
      console.log('  OK salvo!');
    } catch (e) {
      console.log('  [ERRO]', e.message);
    }
  }

  console.log('\n=== TABELA REAL FINAL DO YOUTUBE STUDIO ===');
  await p.goto(CHANNEL_SHORTS_URL, { waitUntil: 'networkidle2' }).catch(() => {});
  await sleep(3000);
  const rows = await p.evaluate(() =>
    Array.from(document.querySelectorAll('ytcp-video-row')).map((r) => ({
      t: r.querySelector('#video-title')?.innerText?.trim(),
      v: r.querySelector('.tablecell-visibility')?.innerText?.replace(/\s+/g, ' ').trim(),
      d: r.querySelector('.tablecell-date')?.innerText?.replace(/\s+/g, ' ').trim(),
    }))
  );
  rows.forEach((r, i) => console.log(`${i + 1} | ${r.v} | ${r.d} | ${r.t}`));
  await b.close();
}

main().catch((e) => {
  console.error('[ERRO]', e);
  process.exit(1);
});
