#!/usr/bin/env node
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
      const href = r.querySelector('a#video-title')?.getAttribute('href') || '';
      const id = (href.match(/\/video\/([^/]+)/) || [])[1] || '';
      return { id, vis, date, title };
    });
  });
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

  await p.goto(CHANNEL_SHORTS_URL, { waitUntil: 'networkidle2' }).catch(() => {});
  await sleep(4000);

  const all = [];
  let pageNum = 1;
  while (pageNum <= 5) {
    const rows = await scrapeRows(p);
    console.log(`\n--- Página ${pageNum} (${rows.length} vídeos) ---`);
    rows.forEach((r, i) => console.log(`  [${all.length + i + 1}] ${r.id} | ${r.vis} | ${r.date} | ${r.title}`));
    all.push(...rows);

    const hasNext = await p.evaluate(() => {
      const next = document.querySelector('#navigate-after');
      if (!next) return false;
      const disabled = next.hasAttribute('disabled') || next.getAttribute('aria-disabled') === 'true';
      if (disabled) return false;
      next.click();
      return true;
    });
    if (!hasNext) break;
    pageNum++;
    await sleep(3000);
  }

  console.log(`\nTOTAL ENCONTRADOS: ${all.length}`);
  const byVis = {};
  for (const r of all) {
    const k = r.vis || 'UNKNOWN';
    byVis[k] = (byVis[k] || 0) + 1;
  }
  console.log('Por visibilidade:', JSON.stringify(byVis, null, 2));

  await b.close();
}

main().catch((e) => {
  console.error('[ERRO]', e);
  process.exit(1);
});
