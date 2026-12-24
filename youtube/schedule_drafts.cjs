#!/usr/bin/env node
/**
 * Agenda todos os rascunhos já enviados no YouTube Studio e VERIFICA na tabela final!
 */
const os = require('os');
const path = require('path');

const revDir = path.join(os.homedir(), 'reverse-engineer-video');
const puppeteer = require(require.resolve('puppeteer', { paths: [revDir, path.join(revDir, 'node_modules')] }));

const CHANNEL_SHORTS_URL = 'https://studio.youtube.com/channel/UClk9eN3eXQgkYND2QtDY0aw/videos/short';

const SCHEDULE = [
  { match: 'vaga fantasma',      date: '24/12/2026', time: '18:00', slug: 'ep02-vaga-14-fantasma' },
  { match: 'ABOBRINHA',          date: '25/12/2026', time: '18:00', slug: 'ep10-churrasco-vegano' },
  { match: 'PIX de R$ 0,01',     date: '26/12/2026', time: '18:00', slug: 'ep03-pix-de-um-centavo' },
  { match: 'HUMILHOU o Breno',   date: '27/12/2026', time: '18:00', slug: 'ep08-influenciador-por-1-dia' },
  { match: 'BOLO FIT de R$ 40',  date: '28/12/2026', time: '18:00', slug: 'ep06-bolo-de-pote-mafia' },
  { match: 'SARADO em 7 dias',   date: '29/12/2026', time: '18:00', slug: 'ep04-academia-primeira-vez' },
  { match: 'VIROU SÍNDICO',      date: '30/12/2026', time: '18:00', slug: 'ep11-eleicao-sindico' },
  { match: 'BATALHA DE KARAOKÊ', date: '31/12/2026', time: '18:00', slug: 'ep05-karaoke-madrugada' },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const b = await puppeteer.launch({
    headless: false,
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    userDataDir: path.join(os.homedir(), '.config/conversa-fiada-yt/chrome-profile'),
    defaultViewport: { width: 1366, height: 900 },
  });
  const p = (await b.pages())[0] || (await b.newPage());
  p.setDefaultTimeout(25000);

  for (const item of SCHEDULE) {
    console.log(`\n=== [${item.slug}] -> ${item.date} ${item.time} ===`);
    await p.goto(CHANNEL_SHORTS_URL, { waitUntil: 'networkidle2' }).catch(() => {});
    await sleep(2500);

    const opened = await p.evaluate((needle) => {
      const rows = Array.from(document.querySelectorAll('ytcp-video-row'));
      const row = rows.find((r) => (r.innerText || '').includes(needle) && (r.innerText || '').includes('Rascunho'));
      if (!row) return 'NOT_FOUND_OR_ALREADY_DONE';
      row.scrollIntoView({ block: 'center' });
      const edit = Array.from(row.querySelectorAll('ytcp-button, button')).find((el) => (el.innerText || '').trim() === 'Editar rascunho');
      if (!edit) return 'NO_EDIT_BTN';
      edit.click();
      return 'OK';
    }, item.match);

    if (opened !== 'OK') {
      console.log('  Skip:', opened);
      continue;
    }

    await sleep(2500);
    await p.evaluate(() => {
      const vis = document.querySelector('#step-badge-3');
      if (vis) vis.click();
    });
    await sleep(1500);

    // Expande Programar
    const exp = await p.$('#second-container-expand-button');
    if (!exp) {
      console.log('  [ERRO] #second-container-expand-button não encontrado');
      continue;
    }
    await exp.click();
    await sleep(900);

    // Abre seletor de data e digita DD/MM/YYYY
    const dp = await p.waitForSelector('#datepicker-trigger', { visible: true, timeout: 10000 });
    await dp.click();
    await sleep(600);
    await p.evaluate(() => {
      const inp = document.querySelector('ytcp-date-picker input, tp-yt-paper-dialog input');
      if (inp) { inp.focus(); inp.select(); }
    });
    await p.keyboard.down('Meta'); await p.keyboard.press('KeyA'); await p.keyboard.up('Meta');
    await p.keyboard.type(item.date, { delay: 35 });
    await p.keyboard.press('Enter');
    await sleep(800);

    // Hora: 18:00
    const timeInp = await p.$('#time-of-day-container input');
    if (timeInp) {
      await timeInp.click({ clickCount: 3 });
      await p.keyboard.down('Meta'); await p.keyboard.press('KeyA'); await p.keyboard.up('Meta');
      await p.keyboard.type(item.time, { delay: 35 });
      await p.keyboard.press('Enter');
      await sleep(700);
    }

    // Confere texto do botão #done-button
    const btnText = await p.evaluate(() => (document.querySelector('#done-button')?.innerText || '').trim());
    console.log('  Botão final:', btnText);

    await p.evaluate(() => {
      const done = document.querySelector('#done-button');
      if (done && !done.hasAttribute('disabled')) done.click();
    });
    await sleep(3000);

    // Fecha modal de confirmação se aparecer
    await p.evaluate(() => {
      const close = document.querySelector('#close-button, ytcp-button#close-button');
      if (close) close.click();
    });
    await sleep(1500);
  }

  // Verificação REAL final na tabela!
  console.log('\n=== VERIFICAÇÃO REAL NA TABELA DE SHORTS ===');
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
