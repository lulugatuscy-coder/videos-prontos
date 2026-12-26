#!/usr/bin/env node
/**
 * Liga o campo "Vídeo relacionado" de Shorts públicos ao vídeo longo 16:9 mais temático.
 * OBS: o YouTube Studio só exibe vídeos JÁ PÚBLICOS no seletor de "Vídeo relacionado".
 * Execute após `long01` (`--YiwlFL19Y`) ficar público (26/12/2026 19:00 BRT) e conforme
 * os demais vídeos longos (`long02–long15`) forem publicados.
 *
 * Uso:
 *   node youtube/link_related_shorts.cjs [--dry-run]
 */
const os = require('os');
const path = require('path');

const revDir = path.join(os.homedir(), 'reverse-engineer-video');
const puppeteer = require(require.resolve('puppeteer', { paths: [revDir, path.join(revDir, 'node_modules')] }));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Mapa temático Short -> trecho do título do vídeo longo alvo (publicado)
// Fallback: long01 ("boleto falso") enquanto só ele estiver público.
const TARGETS = [
  { id: '81hm5ql36x0', tag: 'ep01', prefer: ['mala esquecida desde 1996', 'boleto falso'] },
  { id: 'ScSMWZmdJ4Q', tag: 'ep02', prefer: ['boleto falso'] },
  { id: 'KvNJ72gFggs', tag: 'ep10', prefer: ['buffet cancelou', 'boleto falso'] },
  { id: '5kjCay5dRrU', tag: 'rh01', prefer: ['boleto falso'] },
  { id: 'xt1SrrqFMEM', tag: 'ep03', prefer: ['erro de R$ 40 mil', 'boleto falso'] },
  { id: 'YrdzDVWjUZs', tag: 'ep08', prefer: ['fingiu ser rico', 'boleto falso'] },
  { id: 'ELSKMqOVBOM', tag: 'ep06', prefer: ['buffet cancelou', 'boleto falso'] },
  { id: 'ax2muvXQn3k', tag: 'ep04', prefer: ['pior time da rua', 'boleto falso'] },
  { id: 'VX5S42lj6DI', tag: 'ep05', prefer: ['Ano Novo cedo demais', 'boleto falso'] },
  { id: '9-n4ikc_wYM', tag: 'ep09', prefer: ['fingiu ser rico', 'boleto falso'] },
];

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const b = await puppeteer.launch({
    headless: false,
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    userDataDir: path.join(os.homedir(), '.config/conversa-fiada-yt/chrome-profile'),
    defaultViewport: { width: 1440, height: 950 },
    protocolTimeout: 90000,
    args: ['--no-default-browser-check', '--disable-blink-features=AutomationControlled'],
  });
  try {
    const p = (await b.pages())[0] || (await b.newPage());
    p.setDefaultTimeout(25000);
    p.on('dialog', async (d) => { await d.accept().catch(() => {}); });

    for (const item of TARGETS) {
      await p.goto(`https://studio.youtube.com/video/${item.id}/edit`, { waitUntil: 'domcontentloaded' }).catch(() => {});
      await sleep(3200);
      const opened = await p.evaluate(() => {
        const el = document.querySelector('ytcp-shorts-content-links-picker, #related-video-picker');
        if (!el) return false;
        el.scrollIntoView({ block: 'center' });
        const trig = el.querySelector('ytcp-dropdown-trigger, button, .container') || el;
        trig.click();
        return true;
      });
      if (!opened) {
        console.log(`[SKIP] ${item.tag} (${item.id}): seletor não encontrado`);
        continue;
      }
      await sleep(1600);
      const picked = await p.evaluate((prefers) => {
        const cards = Array.from(document.querySelectorAll('ytcp-entity-card, .card, ytcp-video-pick-dialog [role="option"]'));
        for (const pref of prefers) {
          const hit = cards.find(c => (c.innerText || '').toLowerCase().includes(pref.toLowerCase()));
          if (hit) { hit.click(); return (hit.innerText || '').replace(/\s+/g, ' ').trim(); }
        }
        return null;
      }, item.prefer);
      if (!picked) {
        console.log(`[MISS] ${item.tag}: nenhum vídeo longo público correspondente disponível ainda.`);
        await p.keyboard.press('Escape');
        continue;
      }
      if (dryRun) {
        console.log(`[DRY] ${item.tag} -> "${picked}"`);
        continue;
      }
      await sleep(700);
      const saved = await p.evaluate(() => {
        const btn = document.querySelector('#save, ytcp-button#save');
        if (btn && !btn.hasAttribute('disabled') && btn.getAttribute('aria-disabled') !== 'true') { btn.click(); return true; }
        return false;
      });
      await sleep(2500);
      console.log(`[OK] ${item.tag} -> "${picked}" (saved=${saved})`);
    }
  } finally {
    await b.close().catch(() => {});
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
