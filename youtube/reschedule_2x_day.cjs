#!/usr/bin/env node
/**
 * Reagenda os 32 vídeos já programados no YouTube Studio para 2 vídeos/dia
 * (12:00 e 18:30 BRT — férias escolares), cobrindo 25/12/2026 -> 09/01/2027.
 * Usa clique exato no calendário (nunca digita data) e valida o texto final.
 */
const os = require('os');
const path = require('path');

const revDir = path.join(os.homedir(), 'reverse-engineer-video');
const puppeteer = require(require.resolve('puppeteer', { paths: [revDir, path.join(revDir, 'node_modules')] }));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Ordem exata alternando gêneros (IDs verificados ao vivo em audit_shorts_list.cjs)
const ITEMS = [
  { id: 'KvNJ72gFggs', date: '2026-12-25', time: '12:00', name: 'ep10-churrasco-vegano' },
  { id: 'xt1SrrqFMEM', date: '2026-12-25', time: '18:30', name: 'ep03-pix-de-um-centavo' },
  { id: 'YrdzDVWjUZs', date: '2026-12-26', time: '12:00', name: 'ep08-influenciador-por-1-dia' },
  { id: 'ELSKMqOVBOM', date: '2026-12-26', time: '18:30', name: 'ep06-bolo-de-pote-mafia' },
  { id: 'ax2muvXQn3k', date: '2026-12-27', time: '12:00', name: 'ep04-academia-primeira-vez' },
  { id: 'MXLD_bRTfy4', date: '2026-12-27', time: '18:30', name: 'ep11-eleicao-sindico' },
  { id: 'VX5S42lj6DI', date: '2026-12-28', time: '12:00', name: 'ep05-karaoke-madrugada' },
  { id: '9-n4ikc_wYM', date: '2026-12-28', time: '18:30', name: 'ep09-jantar-chique' },
  { id: '1Xl1qdY_5Go', date: '2026-12-29', time: '12:00', name: 'ep07-viagem-excursao' },
  { id: 'X2ZToRMlomM', date: '2026-12-29', time: '18:30', name: 'ep12-motorista-nota-1' },
  { id: 'lRpN-gGmQ3I', date: '2026-12-30', time: '12:00', name: 'ep13-corte-de-cabelo' },
  { id: 'ezIYr2arFoE', date: '2026-12-30', time: '18:30', name: 'ep14-festa-surpresa-errada' },
  { id: 'Zysx02_Tadc', date: '2026-12-31', time: '12:00', name: 'ep15-black-friday-geladeira' },
  { id: 'Mj8HBHaWMbY', date: '2026-12-31', time: '18:30', name: 'ep16-prova-de-habilitacao' },
  { id: 'NqmqEuA3vag', date: '2027-01-01', time: '12:00', name: 'ep17-dieta-de-segunda' },
  { id: 'iA6Q4QqjKPU', date: '2027-01-01', time: '18:30', name: 'ep18-entrevista-de-emprego' },
  { id: 'dcUplvcmjhs', date: '2027-01-02', time: '12:00', name: 'ep19-chuva-no-varal' },
  { id: 'XkeNh_B2V20', date: '2027-01-02', time: '18:30', name: 'ep20-casamento-do-ano' },
  { id: 'MuxstyOklMo', date: '2027-01-03', time: '12:00', name: 'ep21-microondas-explodiu' },
  { id: 'Nmw9mB4BuI8', date: '2027-01-03', time: '18:30', name: 'ep22-trote-da-pizza' },
  { id: '3Chh8AzwMEo', date: '2027-01-04', time: '12:00', name: 'ep23-soneca-do-onibus' },
  { id: 'TNbC1qtT8wY', date: '2027-01-04', time: '18:30', name: 'ep24-plantao-do-barulho' },
  { id: 'vxP3yqsOTes', date: '2027-01-05', time: '12:00', name: 'ep25-amigo-secreto-ruim' },
  { id: 'iSGcWeul92A', date: '2027-01-05', time: '18:30', name: 'ep26-podcast-do-bairro' },
  { id: 'm3Fjefabeno', date: '2027-01-06', time: '12:00', name: 'ep27-heranca-da-avo' },
  { id: 'xWiZX1crTO4', date: '2027-01-06', time: '18:30', name: 'ep28-segredo-do-porteiro' },
  { id: 'JAObAlDr7vc', date: '2027-01-07', time: '12:00', name: 'ep29-marmita-trocada' },
  { id: 'uaSom9CZVDs', date: '2027-01-07', time: '18:30', name: 'ep30-falso-milionario' },
  { id: 'gCzo45-5FGE', date: '2027-01-08', time: '12:00', name: 'ep31-apagao-no-predio' },
  { id: 'ImWqyPkSoJw', date: '2027-01-08', time: '18:30', name: 'ep32-promessa-do-campeonato' },
  { id: 'nWSIxnE7K08', date: '2027-01-09', time: '12:00', name: 'ep33-mentira-da-viagem' },
  { id: 'IwIdqreFc3E', date: '2027-01-09', time: '18:30', name: 'ep34-restaurante-secreto' },
];

async function pickDate(p, isoDate) {
  const [yyyy, mm, dd] = isoDate.split('-');
  const dayStr = String(parseInt(dd, 10));
  const isDec = mm === '12';
  const monthHint = isDec ? 'dez' : 'jan';

  const dp = await p.waitForSelector('#datepicker-trigger', { visible: true, timeout: 12000 });
  const before = await p.evaluate(() => document.querySelector('#datepicker-trigger')?.innerText?.trim());
  await p.evaluate(() => document.querySelector('#datepicker-trigger')?.scrollIntoView({ block: 'center' }));
  await dp.click();
  await p.waitForSelector('span.calendar-day', { visible: true, timeout: 8000 }).catch(() => {});
  await sleep(650);

  const picked = await p.evaluate((d, wantDec) => {
    const all = Array.from(document.querySelectorAll('span.calendar-day, .calendar-day, button[class*="day"]'));
    const matching = all.filter((el) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return false;
      if (String(el.className || '').includes('disabled') || el.hasAttribute('disabled')) return false;
      return (el.innerText || '').trim() === d;
    });
    if (!matching.length) return { ok: false, count: 0 };
    let target = matching[0];
    if (!wantDec && matching.length >= 3) target = matching[1];
    target.scrollIntoView({ block: 'center' });
    target.click();
    return { ok: true, count: matching.length };
  }, dayStr, isDec);

  await sleep(700);
  const after = await p.evaluate(() => document.querySelector('#datepicker-trigger')?.innerText?.trim());
  const re = new RegExp(`\\b${dayStr}\\s+de\\s+${monthHint}\\.?\\s+de\\s+${yyyy}\\b`, 'i');
  const ok = re.test(after || '');
  console.log(`  Calendário: "${before}" -> "${after}" (${JSON.stringify(picked)}) ok=${ok}`);
  return ok;
}

async function main() {
  const only = process.argv.slice(2);
  const list = only.length ? ITEMS.filter((x) => only.includes(x.name) || only.includes(x.id)) : ITEMS;

  const b = await puppeteer.launch({
    headless: false,
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    userDataDir: path.join(os.homedir(), '.config/conversa-fiada-yt/chrome-profile'),
    defaultViewport: { width: 1366, height: 900 },
    protocolTimeout: 60000,
  });
  const p = (await b.pages())[0] || (await b.newPage());
  p.setDefaultTimeout(25000);

  let okCount = 0;
  for (const it of list) {
    console.log(`\n=== [${it.name}] (${it.id}) -> ${it.date} ${it.time} ===`);
    await p.goto(`https://studio.youtube.com/video/${it.id}/edit`, { waitUntil: 'networkidle2' }).catch(() => {});
    await sleep(2200);

    // Abre dropdown de visibilidade
    const opened = await p.evaluate(() => {
      const el = document.querySelector('#visibility-text');
      if (!el) return false;
      el.scrollIntoView({ block: 'center' });
      el.click();
      return true;
    });
    if (!opened) {
      console.log('  [AVISO] #visibility-text não encontrado — pulando.');
      continue;
    }
    await sleep(1000);

    const dateOk = await pickDate(p, it.date);
    if (!dateOk) {
      console.log(`  [AVISO] Data não bateu ${it.date} — pulando salvar.`);
      continue;
    }

    const ti = await p.$('#time-of-day-container input');
    if (ti) {
      await ti.click({ clickCount: 3 });
      await p.keyboard.down('Meta'); await p.keyboard.press('KeyA'); await p.keyboard.up('Meta');
      await p.keyboard.type(it.time, { delay: 30 });
      await p.keyboard.press('Enter');
      await sleep(600);
    }

    // Concluído (popup de visibilidade — mesmo seletor comprovado de set_exact_dec_dates.cjs)
    const popupBtn = await p.evaluate(() => {
      const b1 = document.querySelector('#save-button, #done-button');
      if (b1 && !b1.hasAttribute('disabled')) { b1.click(); return (b1.innerText || b1.id).trim(); }
      return null;
    });
    await sleep(1100);

    // Clica Salvar na página /edit
    const saved = await p.evaluate(() => {
      const s = document.querySelector('#save, ytcp-button#save');
      if (!s || s.hasAttribute('disabled') || s.getAttribute('aria-disabled') === 'true') return false;
      s.click();
      return true;
    });
    await sleep(2200);
    console.log(`  Popup: ${popupBtn} | Salvar: ${saved}`);
    if (saved) okCount++;
  }

  console.log(`\n=== RESUMO: ${okCount}/${list.length} reagendados ===`);
  await b.close();
}

main().catch((e) => {
  console.error('[ERRO]', e);
  process.exit(1);
});
