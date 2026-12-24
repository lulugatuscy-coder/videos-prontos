#!/usr/bin/env node
/**
 * Sobe e agenda ep35..ep80 (46 episódios) nos slots 2x/dia (12:00 e 18:30 BRT)
 * de 10/01/2027 até 01/02/2027, com likes ocultos e validação real do calendário.
 * Uso: node upload_2x_day_ep35_ep80.cjs [slug ...]
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const revDir = path.join(os.homedir(), 'reverse-engineer-video');
const puppeteer = require(require.resolve('puppeteer', { paths: [revDir, path.join(revDir, 'node_modules')] }));

const REPO = '/Users/luca/videos-prontos';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const SLUGS = [
  'ep35-aluguel-do-quarto', 'ep36-carta-do-crush', 'ep37-desafio-do-silencio', 'ep38-formatura-da-vo',
  'ep39-guru-da-economia', 'ep40-feirinha-das-criancas', 'ep41-medico-de-google', 'ep42-troca-de-identidade',
  'ep43-receita-proibida', 'ep44-despedida-do-dudu', 'ep45-cadeado-da-bicicleta', 'ep46-senha-do-wifi-impossivel',
  'ep47-alerta-de-chuva-falso', 'ep48-sopa-da-madrugada', 'ep49-aula-de-ingles-do-dudu', 'ep50-guerra-do-ar-condicionado',
  'ep51-sorteio-do-bolo-gigante', 'ep52-alarme-de-seis-horas', 'ep53-filtro-de-foto-exagerado', 'ep54-cachorro-do-vizinho-genius',
  'ep55-reforma-do-domingo', 'ep56-desafio-da-pimenta', 'ep57-chinelo-trocado-churrasco', 'ep58-microfone-aberto-live',
  'ep59-cafe-com-sal', 'ep60-foto-3x4-desastre', 'ep61-pipa-na-laje', 'ep62-fofoca-do-elevador',
  'ep63-piscina-do-predio-lotada', 'ep64-audio-de-5-minutos', 'ep65-sorvete-que-sumiu', 'ep66-controle-sumido',
  'ep67-bola-no-telhado', 'ep68-selfie-no-vento', 'ep69-troco-de-balinha', 'ep70-fone-no-maximo',
  'ep71-guarda-chuva-invertido', 'ep72-planta-de-plastico', 'ep73-fura-fila-karma', 'ep74-panela-de-pressao-medo',
  'ep75-aniversario-errado', 'ep76-mesa-bamba-padaria', 'ep77-mensagem-grupo-errado', 'ep78-corrida-do-elevador',
  'ep79-bolo-da-conversa-fiada', 'ep80-volta-as-aulas-surpresa',
];

function slotForIndex(i) {
  // i=0 -> 2027-01-10 12:00, i=1 -> 2027-01-10 18:30, ..., i=44 -> 2027-02-01 12:00, i=45 -> 2027-02-01 18:30
  const base = new Date(Date.UTC(2027, 0, 10));
  const dayOffset = Math.floor(i / 2);
  base.setUTCDate(base.getUTCDate() + dayOffset);
  const yyyy = base.getUTCFullYear();
  const mm = String(base.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(base.getUTCDate()).padStart(2, '0');
  const time = i % 2 === 0 ? '12:00' : '18:30';
  return { date: `${yyyy}-${mm}-${dd}`, time };
}

async function setContentEditable(p, sel, text) {
  await p.waitForSelector(sel, { visible: true, timeout: 20000 });
  const el = await p.$(sel);
  await el.click({ clickCount: 3 });
  await p.keyboard.down('Meta'); await p.keyboard.press('KeyA'); await p.keyboard.up('Meta');
  await p.keyboard.press('Backspace');
  await p.keyboard.sendCharacter(text);
}

async function pickDate(p, isoDate) {
  const [yyyy, mm, dd] = isoDate.split('-');
  const dayStr = String(parseInt(dd, 10));
  const monthHint = mm === '01' ? 'jan' : 'fev';

  const dp = await p.waitForSelector('#datepicker-trigger', { visible: true, timeout: 12000 });
  const before = await p.evaluate(() => document.querySelector('#datepicker-trigger')?.innerText?.trim());
  await p.evaluate(() => document.querySelector('#datepicker-trigger')?.scrollIntoView({ block: 'center' }));
  await dp.click();
  await p.waitForSelector('span.calendar-day', { visible: true, timeout: 8000 }).catch(() => {});
  await sleep(700);

  const picked = await p.evaluate((d, wantFeb) => {
    const all = Array.from(document.querySelectorAll('span.calendar-day, .calendar-day, button[class*="day"]'));
    const matching = all.filter((el) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return false;
      if (String(el.className || '').includes('disabled') || el.hasAttribute('disabled')) return false;
      return (el.innerText || '').trim() === d;
    });
    if (!matching.length) return { ok: false, count: 0 };
    let target = matching[0];
    if (wantFeb) {
      target = matching[matching.length - 1];
    } else if (matching.length >= 3 || (matching.length === 2 && Number(d) >= 29)) {
      target = matching[1];
    }
    target.scrollIntoView({ block: 'center' });
    target.click();
    return { ok: true, count: matching.length };
  }, dayStr, mm === '02');

  await sleep(800);
  const after = await p.evaluate(() => document.querySelector('#datepicker-trigger')?.innerText?.trim());
  const re = new RegExp(`\\b${dayStr}\\s+de\\s+${monthHint}\\.?\\s+de\\s+${yyyy}\\b`, 'i');
  const ok = re.test(after || '');
  console.log(`  Calendário: "${before}" -> "${after}" (${JSON.stringify(picked)}) ok=${ok}`);
  return ok;
}

async function uploadOne(slug, slot) {
  const meta = JSON.parse(fs.readFileSync(path.join(REPO, slug, 'meta.json'), 'utf-8'));
  const videoPath = path.join(REPO, slug, 'final.mp4');
  console.log(`\n=== [${slug}] -> ${slot.date} ${slot.time} ===`);

  const b = await puppeteer.launch({
    headless: false,
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    userDataDir: path.join(os.homedir(), '.config/conversa-fiada-yt/chrome-profile'),
    defaultViewport: { width: 1366, height: 900 },
    protocolTimeout: 60000,
  });
  try {
    const p = (await b.pages())[0] || (await b.newPage());
    p.setDefaultTimeout(25000);
    await p.goto('https://studio.youtube.com', { waitUntil: 'networkidle2' }).catch(() => {});
    await sleep(2200);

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
    await sleep(3500);

    const bodyAfterUpload = await p.evaluate(() => document.body.innerText || '');
    if (/limite diário de envios|o limite diário|daily upload limit|alcançou o limite/i.test(bodyAfterUpload)) {
      console.log('  [LIMITE DIÁRIO ATINGIDO] Parando!');
      return 'LIMIT';
    }

    await p.waitForSelector('#title-textarea #textbox', { visible: true, timeout: 25000 });
    await sleep(800);
    await setContentEditable(p, '#title-textarea #textbox', String(meta.title).slice(0, 100));
    await setContentEditable(p, '#description-textarea #textbox', String(meta.description || ''));
    await p.evaluate(() => {
      document.querySelector('tp-yt-paper-radio-button[name="VIDEO_MADE_FOR_KIDS_NOT_MFK"]')?.click();
    });

    await p.evaluate(() => {
      const more = document.querySelector('#toggle-button, ytcp-button#toggle-button');
      if (more && (more.innerText || '').toLowerCase().includes('mostrar mais')) {
        more.scrollIntoView({ block: 'center' });
        more.click();
      }
    });
    await sleep(700);
    await p.evaluate(() => {
      const box = Array.from(document.querySelectorAll('ytcp-checkbox-lit')).find((c) => (c.innerText || '').toLowerCase().includes('gostaram'));
      if (box && (box.hasAttribute('checked') || box.getAttribute('aria-checked') === 'true')) {
        box.scrollIntoView({ block: 'center' });
        box.click();
      }
    });

    await p.evaluate(() => document.querySelector('#step-badge-3')?.click());
    await sleep(1400);

    const expOk = await p.evaluate(() => {
      const e = document.querySelector('#second-container-expand-button');
      if (!e) return false;
      e.scrollIntoView({ block: 'center' });
      e.click();
      return true;
    });
    if (!expOk) { console.log('  [AVISO] #second-container-expand-button ausente.'); return 'SKIP'; }
    await sleep(1100);

    if (!(await pickDate(p, slot.date))) return 'DATE_FAIL';

    const ti = await p.$('#time-of-day-container input');
    if (ti) {
      await ti.click({ clickCount: 3 });
      await p.keyboard.down('Meta'); await p.keyboard.press('KeyA'); await p.keyboard.up('Meta');
      await p.keyboard.type(slot.time, { delay: 30 });
      await p.keyboard.press('Enter');
      await sleep(700);
    }

    const doneState = await p.evaluate(() => {
      const d = document.querySelector('#done-button');
      if (!d) return { ok: false, reason: 'missing' };
      const inner = d.querySelector('button');
      const disabled = d.hasAttribute('disabled') || d.getAttribute('aria-disabled') === 'true' || (inner && inner.disabled);
      if (disabled) return { ok: false, reason: 'disabled' };
      d.click();
      return { ok: true, text: (d.innerText || '').trim() };
    });
    console.log('  Botão final:', JSON.stringify(doneState));
    if (!doneState.ok) return 'DONE_DISABLED';
    await sleep(4000);

    const t0 = Date.now();
    while (Date.now() - t0 < 120000) {
      const txt = await p.evaluate(() => document.body.innerText || '').catch(() => '');
      if (!/Enviando\s+\d+%|Uploading\s+\d+%/i.test(txt)) break;
      await sleep(3000);
    }
    console.log(`  ✅ OK: ${slug}`);
    return 'OK';
  } finally {
    await b.close().catch(() => {});
  }
}

async function main() {
  const only = process.argv.slice(2);
  const targets = only.length ? only : SLUGS;
  let ok = 0;
  for (const slug of targets) {
    const idx = SLUGS.indexOf(slug);
    if (idx < 0) { console.log(`[SKIP] desconhecido: ${slug}`); continue; }
    const res = await uploadOne(slug, slotForIndex(idx));
    if (res === 'LIMIT') break;
    if (res === 'OK') ok++;
  }
  console.log(`\n=== RESUMO: ${ok}/${targets.length} agendados ===`);
}

main().catch((e) => { console.error('[ERRO]', e); process.exit(1); });
