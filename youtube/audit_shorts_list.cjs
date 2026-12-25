#!/usr/bin/env node
/**
 * Auditoria read-only completa da aba Conteúdo -> Shorts do YouTube Studio.
 * - Paginação dinâmica sem limite fixo (até #navigate-after ficar desabilitado ou zero novos IDs)
 * - Deduplicação por ID (ou título para rascunhos sem ID)
 * - Captura id, visibilidade, data, views, comentários, likes e título
 * - Opcional: --json <arquivo> para salvar a lista estruturada
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const revDir = path.join(os.homedir(), 'reverse-engineer-video');
const puppeteer = require(require.resolve('puppeteer', { paths: [revDir, path.join(revDir, 'node_modules')] }));

const CHANNEL_SHORTS_URL = 'https://studio.youtube.com/channel/UClk9eN3eXQgkYND2QtDY0aw/videos/short';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function scrapeRows(p) {
  return p.evaluate(() => {
    const rows = Array.from(document.querySelectorAll('ytcp-video-row'));
    return rows.map((r) => {
      const title = (r.querySelector('#video-title')?.innerText || '').trim();
      const vis = (r.querySelector('div.tablecell-visibility')?.innerText || '').replace(/\s+/g, ' ').trim();
      const date = (r.querySelector('div.tablecell-date')?.innerText || '').replace(/\s+/g, ' ').trim();
      const views = (r.querySelector('div.tablecell-views')?.innerText || '').replace(/\s+/g, ' ').trim();
      const comments = (r.querySelector('div.tablecell-comments')?.innerText || '').replace(/\s+/g, ' ').trim();
      const likes = (r.querySelector('div.tablecell-likes')?.innerText || '').replace(/\s+/g, ' ').trim();
      const href = r.querySelector('a#video-title')?.getAttribute('href') || '';
      const id = (href.match(/\/video\/([^/]+)/) || [])[1] || '';
      return { id, vis, date, views, comments, likes, title };
    });
  });
}

async function main() {
  const args = process.argv.slice(2);
  const jsonIdx = args.indexOf('--json');
  const outJson = jsonIdx >= 0 ? args[jsonIdx + 1] : null;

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

    await p.goto(CHANNEL_SHORTS_URL, { waitUntil: 'networkidle2' }).catch(() => {});
    await sleep(4000);

    const seen = new Set();
    const all = [];
    let pageNum = 1;
    while (pageNum <= 50) {
      const rows = await scrapeRows(p);
      const pageDesc = await p.evaluate(() => (document.querySelector('.page-description')?.innerText || '').trim());
      let added = 0;
      const fresh = [];
      for (const r of rows) {
        const key = r.id ? `id:${r.id}` : `draft:${r.title}`;
        if (seen.has(key)) continue;
        seen.add(key);
        all.push(r);
        fresh.push(r);
        added++;
      }
      console.log(`\n--- Página ${pageNum} (${pageDesc || rows.length + ' vídeos'} | +${added} novos) ---`);
      fresh.forEach((r, i) => {
        console.log(`  [${all.length - fresh.length + i + 1}] ${r.id || '(sem id)'} | ${r.vis} | ${r.date} | v=${r.views || '-'} c=${r.comments || '-'} | ${r.title}`);
      });
      if (added === 0 && pageNum > 1) break;

      const hasNext = await p.evaluate(() => {
        const next = document.querySelector('#navigate-after');
        if (!next) return false;
        const disabled = next.hasAttribute('disabled') || next.getAttribute('aria-disabled') === 'true' || next.classList.contains('disabled');
        if (disabled) return false;
        next.scrollIntoView({ block: 'center' });
        next.click();
        return true;
      });
      if (!hasNext) break;
      pageNum++;
      await sleep(3200);
    }

    console.log(`\nTOTAL ÚNICOS ENCONTRADOS: ${all.length}`);
    const byVis = {};
    for (const r of all) {
      const k = r.vis || 'UNKNOWN';
      byVis[k] = (byVis[k] || 0) + 1;
    }
    console.log('Por visibilidade:', JSON.stringify(byVis, null, 2));

    if (outJson) {
      fs.writeFileSync(outJson, JSON.stringify(all, null, 2));
      console.log(`Salvo em: ${outJson}`);
    }
  } finally {
    await b.close().catch(() => {});
  }
}

main().catch((e) => {
  console.error('[ERRO]', e);
  process.exit(1);
});
