#!/usr/bin/env node
/**
 * Atualiza TODOS os 7 vídeos agendados para as datas EXATAS de dezembro/2026
 * (25, 26, 27, 28, 29, 30, 31 às 18:00) usando matching[0] (DEZ/2026) no calendário!
 */
const os = require('os');
const path = require('path');

const revDir = path.join(os.homedir(), 'reverse-engineer-video');
const puppeteer = require(require.resolve('puppeteer', { paths: [revDir, path.join(revDir, 'node_modules')] }));

const CHANNEL_SHORTS_URL = 'https://studio.youtube.com/channel/UClk9eN3eXQgkYND2QtDY0aw/videos/short';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const JOBS = [
  { id: 'KvNJ72gFggs', day: '25', slug: 'ep10-churrasco-vegano' },
  { id: 'xt1SrrqFMEM', day: '26', slug: 'ep03-pix-de-um-centavo' },
  { id: 'YrdzDVWjUZs', day: '27', slug: 'ep08-influenciador-por-1-dia' },
  { id: 'ELSKMqOVBOM', day: '28', slug: 'ep06-bolo-de-pote-mafia' },
  { id: 'ax2muvXQn3k', day: '29', slug: 'ep04-academia-primeira-vez' },
  { id: 'MXLD_bRTfy4', day: '30', slug: 'ep11-eleicao-sindico' },
  { id: 'VX5S42lj6DI', day: '31', slug: 'ep05-karaoke-madrugada' },
];

async function pickDecDay(p, dayStr) {
  const dp = await p.waitForSelector('#datepicker-trigger', { visible: true, timeout: 12000 });
  const before = await p.evaluate(() => document.querySelector('#datepicker-trigger')?.innerText?.trim());
  await dp.click();
  await sleep(900);

  // Se o calendário abriu em janeiro/2027 (para os 3 que estavam em jan), volta 1 mês!
  if ((before || '').includes('jan')) {
    await p.evaluate(() => {
      const prev = document.querySelector('#prev-month-button, ytcp-icon-button[aria-label*="anterior"], ytcp-icon-button[aria-label*="Previous"]');
      if (prev) prev.click();
    });
    await sleep(700);
  }

  const picked = await p.evaluate((d) => {
    const all = Array.from(document.querySelectorAll('span.calendar-day, .calendar-day'));
    const matching = all.filter((el) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return false;
      if (String(el.className || '').includes('disabled') || el.hasAttribute('disabled')) return false;
      return (el.innerText || '').trim() === d;
    });
    if (!matching.length) return { ok: false, total: all.length };
    // matching[0] = PRIMEIRO mês visível (dezembro/2026!)
    const target = matching[0];
    target.click();
    return { ok: true, count: matching.length };
  }, dayStr);

  await sleep(800);
  const after = await p.evaluate(() => document.querySelector('#datepicker-trigger')?.innerText?.trim());
  console.log(`  Calendário: "${before}" -> "${after}" (${JSON.stringify(picked)})`);
  return (after || '').includes(dayStr) && (after || '').includes('dez');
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

  for (const job of JOBS) {
    console.log(`\n=== [${job.slug}] (${job.id}) -> ${job.day} de dez. de 2026 18:00 ===`);
    await p.goto(`https://studio.youtube.com/video/${job.id}/edit`, { waitUntil: 'networkidle2' }).catch(() => {});
    await sleep(2800);

    const opened = await p.evaluate(() => {
      const el = document.querySelector('#visibility-text');
      if (!el) return false;
      el.scrollIntoView({ block: 'center' });
      el.click();
      return true;
    });
    if (!opened) { console.log('  [ERRO] #visibility-text não encontrado'); continue; }
    await sleep(1200);

    const dateOk = await pickDecDay(p, job.day);
    if (!dateOk) { console.log('  [ERRO] Não confirmou dez/' + job.day); continue; }
    await setTime1800(p);

    // Concluído (popup de visibilidade)
    const doneClicked = await p.evaluate(() => {
      const b1 = document.querySelector('#save-button, #done-button');
      if (b1 && !b1.hasAttribute('disabled')) { b1.click(); return (b1.innerText || b1.id).trim(); }
      return null;
    });
    await sleep(1200);

    // Salvar (página de edição do vídeo)
    const saveClicked = await p.evaluate(() => {
      const b2 = document.querySelector('#save, ytcp-button#save');
      if (b2 && !b2.hasAttribute('disabled')) { b2.click(); return 'SAVED'; }
      return 'SAVE_DISABLED';
    });
    console.log(`  Popup: ${doneClicked} | Página: ${saveClicked}`);
    await sleep(2500);
  }

  console.log('\n=== TABELA REAL FINAL VERIFICADA NO YOUTUBE STUDIO ===');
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
