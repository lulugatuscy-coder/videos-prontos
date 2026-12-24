#!/usr/bin/env node
/**
 * Sobe, oculta likes e agenda com CLIQUE EXATO no calendário de Janeiro/2027
 * todos os episódios pendentes (ep09, ep07, ep12-ep26).
 * Para de forma limpa se o YouTube atingir o limite diário de uploads!
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const revDir = path.join(os.homedir(), 'reverse-engineer-video');
const puppeteer = require(require.resolve('puppeteer', { paths: [revDir, path.join(revDir, 'node_modules')] }));

const REPO = '/Users/luca/videos-prontos';
const CHANNEL_SHORTS_URL = 'https://studio.youtube.com/channel/UClk9eN3eXQgkYND2QtDY0aw/videos/short';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const QUEUE = [
  'ep09-jantar-chique',
  'ep07-viagem-excursao',
  'ep12-motorista-nota-1',
  'ep13-corte-de-cabelo',
  'ep14-festa-surpresa-errada',
  'ep15-black-friday-geladeira',
  'ep16-prova-de-habilitacao',
  'ep17-dieta-de-segunda',
  'ep18-entrevista-de-emprego',
  'ep19-chuva-no-varal',
  'ep20-casamento-do-ano',
  'ep21-microondas-explodiu',
  'ep22-trote-da-pizza',
  'ep23-soneca-do-onibus',
  'ep24-plantao-do-barulho',
  'ep25-amigo-secreto-ruim',
  'ep26-podcast-do-bairro',
  'ep27-heranca-da-avo',
  'ep28-segredo-do-porteiro',
  'ep29-marmita-trocada',
  'ep30-falso-milionario',
  'ep31-apagao-no-predio',
  'ep32-promessa-do-campeonato',
  'ep33-mentira-da-viagem',
  'ep34-restaurante-secreto',
];

async function setContentEditable(p, sel, text) {
  await p.waitForSelector(sel, { visible: true, timeout: 20000 });
  const el = await p.$(sel);
  await el.click({ clickCount: 3 });
  await p.keyboard.down('Meta'); await p.keyboard.press('KeyA'); await p.keyboard.up('Meta');
  await p.keyboard.press('Backspace');
  await p.keyboard.sendCharacter(text);
}

async function pickJanDay(p, dayStr) {
  const dp = await p.waitForSelector('#datepicker-trigger', { visible: true, timeout: 12000 });
  const before = await p.evaluate(() => document.querySelector('#datepicker-trigger')?.innerText?.trim());
  await p.evaluate(() => {
    const dpEl = document.querySelector('#datepicker-trigger');
    if (dpEl) { dpEl.scrollIntoView({ block: 'center' }); }
  });
  await dp.click();
  await p.waitForSelector('span.calendar-day', { visible: true, timeout: 8000 }).catch(() => {});
  await sleep(700);
  const picked = await p.evaluate((d) => {
    const all = Array.from(document.querySelectorAll('span.calendar-day, .calendar-day, button[class*="day"]'));
    const matching = all.filter((el) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return false;
      if (String(el.className || '').includes('disabled') || el.hasAttribute('disabled')) return false;
      return (el.innerText || '').trim() === d;
    });
    if (!matching.length) return { ok: false, count: 0, totalDays: all.length };
    const target = matching.length >= 3 ? matching[1] : matching[0];
    target.scrollIntoView({ block: 'center' });
    target.click();
    return { ok: true, count: matching.length };
  }, dayStr);

  await sleep(800);
  const after = await p.evaluate(() => document.querySelector('#datepicker-trigger')?.innerText?.trim());
  console.log(`  Calendário: "${before}" -> "${after}" (${JSON.stringify(picked)})`);
  const re = new RegExp(`\\b${dayStr}\\s+de\\s+jan\\.?\\s+de\\s+2027\\b`, 'i');
  return re.test(after || '');
}

async function main() {
  const only = process.argv.slice(2);
  const list = only.length ? only : QUEUE;

  const b = await puppeteer.launch({
    headless: false,
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    userDataDir: path.join(os.homedir(), '.config/conversa-fiada-yt/chrome-profile'),
    defaultViewport: { width: 1366, height: 900 },
    protocolTimeout: 60000,
  });
  const p = (await b.pages())[0] || (await b.newPage());
  p.setDefaultTimeout(25000);

  const done = [];
  for (const slug of list) {
    const meta = JSON.parse(fs.readFileSync(path.join(REPO, slug, 'meta.json'), 'utf-8'));
    const videoPath = path.join(REPO, slug, 'final.mp4');
    const [, , dd] = String(meta.scheduleDate).split('-');
    const dayStr = String(parseInt(dd, 10));
    const schedTime = meta.scheduleTime || '18:30';

    console.log(`\n=== [${slug}] -> ${dayStr}/01/2027 ${schedTime} ===`);
    await p.goto('https://studio.youtube.com', { waitUntil: 'networkidle2' }).catch(() => {});
    await sleep(2200);

    // Criar -> Enviar vídeos
    await p.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('ytcp-button, button')).find((e) => (e.innerText || '').trim() === 'Criar');
      if (btn) btn.click();
    });
    await sleep(700);
    await p.evaluate(() => {
      const item = Array.from(document.querySelectorAll('tp-yt-paper-item')).find((e) => (e.innerText || '').includes('Enviar vídeos'));
      if (item) item.click();
    });
    await sleep(900);

    const fileInput = await p.waitForSelector('input[type="file"]', { timeout: 15000 });
    await fileInput.uploadFile(videoPath);

    // Espera detalhes OU detecta limite diário (YouTube exibe o banner sobre o form!)
    let limitHit = false;
    await sleep(3500);
    const bodyAfterUpload = await p.evaluate(() => document.body.innerText || '');
    if (/limite diário de envios|o limite diário|daily upload limit|alcançou o limite/i.test(bodyAfterUpload)) {
      console.log('  [LIMITE DIÁRIO ATINGIDO] Parando imediatamente — faça a verificação única no Studio ou aguarde 24h.');
      break;
    }
    try {
      await p.waitForSelector('#title-textarea #textbox', { visible: true, timeout: 25000 });
    } catch {
      console.log('  [ERRO] Formulário não abriu.');
      continue;
    }
    if (limitHit) break;
    await sleep(1000);

    // Título & descrição & Não para crianças
    await setContentEditable(p, '#title-textarea #textbox', String(meta.title).slice(0, 100));
    await setContentEditable(p, '#description-textarea #textbox', String(meta.description || ''));
    await p.evaluate(() => {
      const r = document.querySelector('tp-yt-paper-radio-button[name="VIDEO_MADE_FOR_KIDS_NOT_MFK"]');
      if (r) r.click();
    });

    // Ocultar likes ("Mostrar quantos espectadores gostaram deste vídeo")
    await p.evaluate(() => {
      const more = document.querySelector('#toggle-button, ytcp-button#toggle-button');
      if (more && (more.innerText || '').toLowerCase().includes('mostrar mais')) {
        more.scrollIntoView({ block: 'center' });
        more.click();
      }
    });
    await sleep(800);
    await p.evaluate(() => {
      const box = Array.from(document.querySelectorAll('ytcp-checkbox-lit')).find((c) => (c.innerText || '').toLowerCase().includes('gostaram'));
      if (box && (box.hasAttribute('checked') || box.getAttribute('aria-checked') === 'true')) {
        box.scrollIntoView({ block: 'center' });
        box.click();
      }
    });

    // Ir direto para Visibilidade (#step-badge-3)
    await p.evaluate(() => document.querySelector('#step-badge-3')?.click());
    await sleep(1400);

    // Expande Programar (scrollIntoView + click)
    const expOk = await p.evaluate(() => {
      const e = document.querySelector('#second-container-expand-button');
      if (!e) return false;
      e.scrollIntoView({ block: 'center' });
      e.click();
      return true;
    });
    if (!expOk) {
      const bodyTxt = await p.evaluate(() => document.body.innerText || '');
      if (/limite diário|daily upload limit|alcançou o limite/i.test(bodyTxt)) {
        console.log('  [LIMITE DIÁRIO ATINGIDO] Parando de forma limpa.');
        break;
      }
      console.log('  [AVISO] #second-container-expand-button ausente — pulando.');
      continue;
    }
    await sleep(1200);

    const dateOk = await pickJanDay(p, dayStr);
    if (!dateOk) { console.log('  [AVISO] Data não confirmou jan/' + dayStr); continue; }

    // Hora (18:00 ou 18:30)
    const ti = await p.$('#time-of-day-container input');
    if (ti) {
      await ti.click({ clickCount: 3 });
      await p.keyboard.down('Meta'); await p.keyboard.press('KeyA'); await p.keyboard.up('Meta');
      await p.keyboard.type(schedTime, { delay: 30 });
      await p.keyboard.press('Enter');
      await sleep(700);
    }

    const doneState = await p.evaluate(() => {
      const d = document.querySelector('#done-button');
      if (!d) return { ok: false, reason: 'missing' };
      const inner = d.querySelector('button');
      const disabled = d.hasAttribute('disabled') || d.getAttribute('aria-disabled') === 'true' || (inner && inner.disabled);
      if (disabled) return { ok: false, reason: 'disabled', text: (d.innerText || '').trim() };
      d.click();
      return { ok: true, text: (d.innerText || '').trim() };
    });
    console.log('  Botão final:', JSON.stringify(doneState));
    if (!doneState.ok) {
      console.log(`  [ERRO] #done-button não disparou (${doneState.reason}). Parando sem falso positivo.`);
      break;
    }
    await sleep(4000);

    // Verifica se apareceu erro de limite ou confirmação real
    const confirmTxt = await p.evaluate(() => document.body.innerText || '').catch(() => '');
    if (/limite diário de envios|o limite diário|daily upload limit/i.test(confirmTxt)) {
      console.log('  [LIMITE DIÁRIO ATINGIDO] Vídeo não foi salvo.');
      break;
    }

    // Aguarda upload terminar
    const t0 = Date.now();
    while (Date.now() - t0 < 120000) {
      const txt = await p.evaluate(() => document.body.innerText || '').catch(() => '');
      if (!/Enviando\s+\d+%|Uploading\s+\d+%/i.test(txt)) break;
      await sleep(3000);
    }

    await p.evaluate(() => document.querySelector('#close-button, ytcp-button#close-button')?.click());
    done.push({ slug, date: `${dayStr}/01/2027 ${schedTime}` });
    console.log(`  ✅ OK: ${slug}`);
  }

  console.log(`\n=== RESUMO (${done.length}/${list.length} agendados agora) ===`);
  done.forEach((d) => console.log(`  ${d.date} | ${d.slug}`));
  await b.close();
}

main().catch((e) => {
  console.error('[ERRO]', e);
  process.exit(1);
});
