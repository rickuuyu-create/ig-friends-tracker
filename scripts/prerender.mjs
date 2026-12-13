import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';

// Render only public pages. This entry never imports Firebase or account data.
const vite = await createServer({
  ssr: { noExternal: ['react-router-dom', 'react-router'], resolve: { conditions: ['module', 'import'] } },
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true }, appType: 'custom',
});
try {
  const { langs, render } = await vite.ssrLoadModule('/scripts/render.tsx');
  const shell = await readFile('dist/index.html', 'utf8');
  const sitemap = await readFile('dist/sitemap.xml', 'utf8');
  async function publish(file, page) {
    const html = shell.replace('lang="en"', 'lang="' + page.tag + '"')
      .replace('</head>', () => page.head + '</head>')
      .replace('<div id="root"></div>', () => '<div id="root">' + page.body + '</div>');
    await writeFile('dist/' + file + '.html', html);
  }
  for (const lang of [...langs, 'privacy']) {
    const page = lang === 'privacy' ? render('en', 'privacy') : render(lang, 'index');
    if (!sitemap.includes('<loc>' + page.canonical + '</loc>')) throw Error('Missing sitemap URL ' + page.canonical);
    await publish(lang === 'en' ? 'index' : lang, page);
    if (lang !== 'privacy') {
      await publish('demo-' + lang, render(lang, 'demo'));
      const guide = render(lang, 'guide');
      if (!sitemap.includes('<loc>' + guide.canonical + '</loc>')) throw Error('Missing sitemap URL ' + guide.canonical);
      await publish('guide-' + lang, guide);
    }
  }
  // Cache a complete, versioned app shell on the first install. No account
  // data or external requests are included in the offline cache.
  const assets = (await readdir('dist/assets')).filter(path => /\.(?:css|js)$/.test(path)).sort();
  const version = createHash('sha256').update(shell + JSON.stringify(assets)).digest('hex').slice(0, 12);
  const worker = (await readFile('public/sw.js', 'utf8')).replace('__BUILD__', version)
    .replace('/* APP_ASSETS */', assets.map(asset => JSON.stringify('/assets/' + asset)).join(', '));
  await writeFile('dist/sw.js', worker);
} finally {
  await vite.close();
}
