#!/usr/bin/env node
/**
 * Automação reutilizável do YouTube Studio via Puppeteer (macOS / Windows).
 * Não expõe credenciais nem salva tokens no Git.
 *
 * Uso:
 *   /Users/luca/bin/node youtube/yt_studio_upload.cjs \
 *     --video ep01-tribunal-tupperware/final.mp4 \
 *     --meta ep01-tribunal-tupperware/meta.json \
 *     [--privacy unlisted|private|public] \
 *     [--user-data-dir ~/.config/conversa-fiada-yt/chrome-profile] \
 *     [--cdp http://127.0.0.1:9222] \
 *     [--dry-run]
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const readline = require('readline');

function loadPuppeteer() {
  const revDir = path.join(os.homedir(), 'reverse-engineer-video');
  try {
    return require('puppeteer');
  } catch {
    return require(require.resolve('puppeteer', {
      paths: [revDir, path.join(revDir, 'node_modules'), process.cwd()],
    }));
  }
}

function parseArgs(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k.startsWith('--')) {
      const key = k.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        out[key] = true;
      } else {
        out[key] = next;
        i++;
      }
    }
  }
  return out;
}

function expandHome(p) {
  if (!p) return p;
  if (p.startsWith('~/')) return path.join(os.homedir(), p.slice(2));
  return p;
}

function waitForEnter(promptText) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(promptText, () => {
      rl.close();
      resolve();
    });
  });
}

function detectChromeExecutable() {
  const candidates = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  return candidates.find((c) => fs.existsSync(c)) || undefined;
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function clickByText(page, labels, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const clicked = await page.evaluate((targets) => {
      const norm = (s) => (s || '').replace(/\s+/g, ' ').trim().toLowerCase();
      const els = Array.from(document.querySelectorAll('button, tp-yt-paper-item, ytcp-button, a, div[role="button"]'));
      for (const t of targets) {
        const nt = norm(t);
        const found = els.find((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return false;
          const txt = norm(el.innerText || el.textContent);
          const aria = norm(el.getAttribute('aria-label'));
          return txt === nt || aria === nt || txt.includes(nt) || aria.includes(nt);
        });
        if (found) {
          found.click();
          return found.innerText || found.getAttribute('aria-label') || t;
        }
      }
      return null;
    }, labels);
    if (clicked) return clicked;
    await sleep(400);
  }
  throw new Error(`Botão não encontrado: ${labels.join(' | ')}`);
}

async function setContentEditable(page, selector, text) {
  await page.waitForSelector(selector, { visible: true, timeout: 20000 });
  const el = await page.$(selector);
  await el.click({ clickCount: 3 });
  await page.keyboard.down(process.platform === 'darwin' ? 'Meta' : 'Control');
  await page.keyboard.press('KeyA');
  await page.keyboard.up(process.platform === 'darwin' ? 'Meta' : 'Control');
  await page.keyboard.press('Backspace');
  await page.keyboard.sendCharacter(text);
}

async function run() {
  const args = parseArgs(process.argv);
  if (!args.video || !args.meta) {
    console.error('Uso: node yt_studio_upload.cjs --video <final.mp4> --meta <meta.json> [--privacy unlisted|private|public] [--user-data-dir <dir>] [--cdp <url>] [--dry-run]');
    process.exit(1);
  }

  const videoPath = path.resolve(expandHome(args.video));
  const metaPath = path.resolve(expandHome(args.meta));
  if (!fs.existsSync(videoPath)) throw new Error(`Vídeo não encontrado: ${videoPath}`);
  if (!fs.existsSync(metaPath)) throw new Error(`meta.json não encontrado: ${metaPath}`);

  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
  const title = String(meta.title || path.basename(videoPath, path.extname(videoPath))).slice(0, 100);
  const description = String(meta.description || '');
  const privacy = String(args.privacy || meta.privacyStatus || 'unlisted').toLowerCase();
  const notForKids = meta.selfDeclaredMadeForKids !== true;

  const puppeteer = loadPuppeteer();
  let browser;
  const manualSteps = [];

  if (args.cdp) {
    console.log(`[1/7] Conectando ao navegador já aberto via CDP: ${args.cdp}`);
    browser = await puppeteer.connect({ browserURL: args.cdp, defaultViewport: null });
  } else {
    const userDataDir = path.resolve(
      expandHome(args['user-data-dir'] || '~/.config/conversa-fiada-yt/chrome-profile')
    );
    fs.mkdirSync(userDataDir, { recursive: true });
    const executablePath = detectChromeExecutable();
    console.log(`[1/7] Abrindo Chrome com perfil persistente: ${userDataDir}`);
    browser = await puppeteer.launch({
      headless: false,
      executablePath,
      userDataDir,
      defaultViewport: null,
      args: [
        '--start-maximized',
        '--no-default-browser-check',
        '--disable-blink-features=AutomationControlled',
      ],
    });
  }

  const pages = await browser.pages();
  const page = pages[0] || (await browser.newPage());
  page.setDefaultTimeout(30000);

  await page.goto('https://studio.youtube.com', { waitUntil: 'networkidle2' }).catch(() => {});
  await sleep(1800);

  // Detecta tela de login, 2FA, CAPTCHA ou verificação de conta
  const currentUrl = page.url();
  if (/accounts\.google\.com|signin|challenge|Verify/i.test(currentUrl)) {
    manualSteps.push('Login Google / 2FA / verificação de conta');
    console.log('\n[PAUSA] Faça login/2FA/verificação na janela do Chrome aberta.');
    await waitForEnter('Quando o YouTube Studio carregar, pressione ENTER aqui para continuar... ');
  }

  console.log('[2/7] Clicando em Criar -> Enviar vídeos...');
  await clickByText(page, ['Criar', 'Create'], 20000);
  await sleep(600);
  await clickByText(page, ['Enviar vídeos', 'Upload videos'], 15000);
  await sleep(1000);

  console.log(`[3/7] Enviando arquivo via input[type="file"]: ${videoPath}`);
  const fileInput = await page.waitForSelector('input[type="file"]', { timeout: 20000 });
  await fileInput.uploadFile(videoPath);

  console.log('[4/7] Aguardando formulário de detalhes...');
  await page.waitForSelector('#title-textarea #textbox, ytcp-social-suggestions-textbox#title-textarea #textbox', {
    visible: true,
    timeout: 45000,
  });
  await sleep(1200);

  console.log(`  - Título (${title.length}/100): ${title}`);
  await setContentEditable(page, '#title-textarea #textbox', title);

  console.log(`  - Descrição (${description.length} chars)`);
  await setContentEditable(page, '#description-textarea #textbox', description);

  console.log(`  - Público: ${notForKids ? 'Não é conteúdo para crianças' : 'Sim, é conteúdo para crianças'}`);
  const kidsRadio = notForKids
    ? 'tp-yt-paper-radio-button[name="VIDEO_MADE_FOR_KIDS_NOT_MFK"]'
    : 'tp-yt-paper-radio-button[name="VIDEO_MADE_FOR_KIDS_MFK"]';
  const radioEl = await page.$(kidsRadio);
  if (radioEl) {
    await radioEl.click();
  } else {
    await clickByText(page, notForKids ? ['Não é conteúdo para crianças', "No, it's not made for kids"] : ['Sim, é conteúdo para crianças', "Yes, it's made for kids"], 10000);
  }

  // Captura URL do vídeo no Studio (se visível)
  const studioVideoUrl = await page.evaluate(() => {
    const a = document.querySelector('a.style-scope.ytcp-video-info[href*="youtu.be"], a[href*="youtube.com/shorts/"], a[href*="studio.youtube.com/video/"]');
    return a ? a.href : null;
  }).catch(() => null);

  console.log('[5/7] Avançando pelas abas (Elementos -> Verificações -> Visibilidade)...');
  for (let step = 0; step < 3; step++) {
    const nextSel = await page.$('#next-button, ytcp-button#next-button');
    if (nextSel) {
      await page.waitForFunction(
        () => {
          const btn = document.querySelector('#next-button, ytcp-button#next-button');
          return btn && !btn.hasAttribute('disabled') && btn.getAttribute('aria-disabled') !== 'true';
        },
        { timeout: 20000 }
      ).catch(() => {});
      await nextSel.evaluate((el) => el.scrollIntoView({ block: 'center' })).catch(() => {});
      await nextSel.click().catch(async () => {
        await page.evaluate(() => {
          const btn = document.querySelector('#next-button, ytcp-button#next-button');
          if (btn) btn.click();
        });
      });
    } else {
      await clickByText(page, ['Avançar', 'Próximo', 'Next'], 15000);
    }
    await sleep(1000);
  }

  const scheduleDate = args['schedule-date'] || meta.scheduleDate || null;
  const scheduleTime = args['schedule-time'] || meta.scheduleTime || '18:00';
  let finalStatus = privacy;

  if (scheduleDate && args.schedule !== 'false') {
    const [yyyy, mm, dd] = String(scheduleDate).split('-');
    const ptDate = `${dd}/${mm}/${yyyy}`;
    console.log(`[6/7] Agendando para: ${ptDate} às ${scheduleTime}`);
    try {
      const expand = await page.$('#second-container-expand-button, tp-yt-paper-radio-button[name="SCHEDULE"]');
      if (expand) await expand.click();
      else await clickByText(page, ['Programar', 'Schedule'], 10000);
      await sleep(900);

      // Data
      const dp = await page.waitForSelector('#datepicker-trigger', { visible: true, timeout: 12000 });
      await dp.click();
      await sleep(600);
      const dateInput = await page.waitForSelector('tp-yt-paper-input input.style-scope.tp-yt-paper-input, ytcp-date-picker input', { visible: true, timeout: 10000 });
      await dateInput.click({ clickCount: 3 });
      await page.keyboard.down(process.platform === 'darwin' ? 'Meta' : 'Control');
      await page.keyboard.press('KeyA');
      await page.keyboard.up(process.platform === 'darwin' ? 'Meta' : 'Control');
      await page.keyboard.type(ptDate, { delay: 35 });
      await page.keyboard.press('Enter');
      await sleep(700);

      // Hora
      const timeInput = await page.$('#time-of-day-container input, ytcp-time-of-day-picker input');
      if (timeInput) {
        await timeInput.click({ clickCount: 3 });
        await page.keyboard.down(process.platform === 'darwin' ? 'Meta' : 'Control');
        await page.keyboard.press('KeyA');
        await page.keyboard.up(process.platform === 'darwin' ? 'Meta' : 'Control');
        await page.keyboard.type(scheduleTime, { delay: 35 });
        await page.keyboard.press('Enter');
        await sleep(600);
      }
      finalStatus = `scheduled (${scheduleDate} ${scheduleTime})`;
    } catch (e) {
      console.log(`  [AVISO] Falha ao preencher agendamento (${e.message}), salvando como ${privacy}.`);
      const visSel = ({ private: 'tp-yt-paper-radio-button[name="PRIVATE"]', unlisted: 'tp-yt-paper-radio-button[name="UNLISTED"]', public: 'tp-yt-paper-radio-button[name="PUBLIC"]' })[privacy] || 'tp-yt-paper-radio-button[name="PRIVATE"]';
      const el = await page.$(visSel);
      if (el) await el.click();
      manualSteps.push(`Agendamento (${ptDate} ${scheduleTime})`);
      finalStatus = `fallback-${privacy}`;
    }
  } else {
    console.log(`[6/7] Configurando visibilidade: ${privacy}`);
    const privacyMap = {
      private: 'tp-yt-paper-radio-button[name="PRIVATE"]',
      unlisted: 'tp-yt-paper-radio-button[name="UNLISTED"]',
      public: 'tp-yt-paper-radio-button[name="PUBLIC"]',
    };
    const visSel = privacyMap[privacy] || privacyMap.unlisted;
    await page.waitForSelector(visSel, { visible: true, timeout: 15000 });
    await (await page.$(visSel)).click();
    await sleep(700);
  }

  if (args['dry-run']) {
    finalStatus = `dry-run (${finalStatus})`;
    console.log('[DRY-RUN] Não clicou em Salvar/Publicar/Programar. Revise na janela aberta.');
  } else {
    const doneEl = await page.$('#done-button, ytcp-button#done-button');
    if (doneEl) {
      await page.waitForFunction(
        () => {
          const btn = document.querySelector('#done-button, ytcp-button#done-button');
          return btn && !btn.hasAttribute('disabled') && btn.getAttribute('aria-disabled') !== 'true';
        },
        { timeout: 30000 }
      ).catch(() => {});
      await doneEl.click();
      console.log('  - Botão final clicado: #done-button');
    } else {
      const doneBtn = await clickByText(page, ['Programar', 'Schedule', 'Publicar', 'Publish', 'Salvar', 'Save'], 15000);
      console.log(`  - Botão final clicado: ${doneBtn}`);
    }
    await sleep(3000);
    // Aguarda upload finalizar (evita fechar o Chrome com envio em andamento)
    const uploadWaitStart = Date.now();
    while (Date.now() - uploadWaitStart < 180000) {
      const txt = await page.evaluate(() => document.body.innerText || '').catch(() => '');
      const uploading = /Enviando\s+\d+%|Uploading\s+\d+%/i.test(txt);
      if (!uploading) break;
      const m = txt.match(/(Enviando|Uploading)\s+(\d+%)/i);
      if (m) console.log(`  - Progresso: ${m[2]}`);
      await sleep(3000);
    }
  }

  console.log('\n[7/7] === RELATÓRIO FINAL ===');
  console.log(`  Arquivo enviado:      ${videoPath}`);
  console.log(`  URL no Studio/YT:     ${studioVideoUrl || '(confirme na aba Conteúdo do Studio)'}`);
  console.log(`  Status final:         ${finalStatus}`);
  console.log(`  Intervenção manual:   ${manualSteps.length ? manualSteps.join(', ') : 'nenhuma'}`);

  if (!args.cdp && !args['dry-run']) {
    await browser.close();
  }
}

run().catch((err) => {
  console.error('\n[ERRO]', err.message);
  process.exit(1);
});
