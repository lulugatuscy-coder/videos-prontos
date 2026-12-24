#!/usr/bin/env node
/**
 * Desmarca "Mostrar quantos espectadores gostaram deste vídeo" em todos os
 * vídeos já publicados/agendados do canal ● CONVERSA FIADA no YouTube Studio.
 */
const os = require('os');
const path = require('path');

const revDir = path.join(os.homedir(), 'reverse-engineer-video');
const puppeteer = require(require.resolve('puppeteer', { paths: [revDir, path.join(revDir, 'node_modules')] }));

const CHANNEL_SHORTS_URL = 'https://studio.youtube.com/channel/UClk9eN3eXQgkYND2QtDY0aw/videos/short';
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

  await p.goto(CHANNEL_SHORTS_URL, { waitUntil: 'networkidle2' }).catch(() => {});
  await sleep(3000);

  // Coleta links diretos /video/<id>/edit de todos os vídeos que não são rascunho
  const ids = await p.evaluate(() => {
    const rows = Array.from(document.querySelectorAll('ytcp-video-row'));
    const out = [];
    for (const r of rows) {
      if ((r.innerText || '').includes('Rascunho')) continue;
      const a = r.querySelector('a#video-title, a#thumbnail-anchor');
      const m = a && a.href && a.href.match(/\/video\/([A-Za-z0-9_-]+)/);
      if (m) out.push({ id: m[1], title: (r.querySelector('#video-title')?.innerText || '').trim() });
    }
    return out;
  });

  console.log(`Encontrados ${ids.length} vídeos para ocultar likes.`);

  for (const v of ids) {
    console.log(`\n=== [${v.id}] ${v.title.slice(0, 50)} ===`);
    await p.goto(`https://studio.youtube.com/video/${v.id}/edit`, { waitUntil: 'networkidle2' }).catch(() => {});
    await sleep(2800);

    // Expande "Mostrar mais"
    await p.evaluate(() => {
      const more = document.querySelector('#toggle-button, ytcp-button#toggle-button');
      if (more && (more.innerText || '').toLowerCase().includes('mostrar mais')) {
        more.scrollIntoView({ block: 'center' });
        more.click();
      }
    });
    await sleep(1000);

    // Localiza checkbox "Mostrar quantos espectadores gostaram deste vídeo"
    const res = await p.evaluate(() => {
      const boxes = Array.from(document.querySelectorAll('ytcp-checkbox-lit'));
      const target = boxes.find((b) => {
        const txt = (b.innerText || '').toLowerCase();
        return txt.includes('gostaram') || txt.includes('like');
      });
      if (!target) return { ok: false, reason: 'NOT_FOUND', count: boxes.length };
      target.scrollIntoView({ block: 'center' });
      const checked = target.hasAttribute('checked') || target.getAttribute('aria-checked') === 'true';
      if (checked) {
        target.click();
        return { ok: true, action: 'UNCHECKED' };
      }
      return { ok: true, action: 'ALREADY_HIDDEN' };
    });
    console.log('  Checkbox:', JSON.stringify(res));

    if (res.action === 'UNCHECKED') {
      await sleep(700);
      const saved = await p.evaluate(() => {
        const btn = document.querySelector('#save, ytcp-button#save');
        if (btn && !btn.hasAttribute('disabled')) { btn.click(); return 'SAVED'; }
        return 'NO_SAVE';
      });
      console.log('  Salvar:', saved);
      await sleep(2200);
    }
  }

  console.log('\nCONCLUÍDO: likes ocultados em todos os vídeos processados.');
  await b.close();
}

main().catch((e) => {
  console.error('[ERRO]', e);
  process.exit(1);
});
