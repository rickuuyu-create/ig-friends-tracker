import { readFile, writeFile } from 'node:fs/promises';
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
  for (const lang of [...langs, 'privacy']) {
    const page = lang === 'privacy' ? render('en', true) : render(lang);
    if (!sitemap.includes('<loc>' + page.canonical + '</loc>')) throw Error('Missing sitemap URL ' + page.canonical);
    const html = shell.replace('lang="en"', 'lang="' + page.tag + '"')
      .replace('</head>', () => page.head + '</head>')
      .replace('<div id="root"></div>', () => '<div id="root">' + page.body + '</div>');
    const file = lang === 'en' ? 'index' : lang;
    await writeFile('dist/' + file + '.html', html);
  }
} finally {
  await vite.close();
}
