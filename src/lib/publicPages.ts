// Public demo paths double as coarse, non-personal referral sources. Any
// unknown path or URL parameter is excluded from page-view analytics.
export const demoPaths = ['/demo', '/demo/github', '/demo/instagram', '/demo/threads'];
export const isDemoPath = (pathname: string) => demoPaths.includes(pathname);

export const guidePath = '/share-instagram-profile';

export const localPath = (lang: string, path: string) =>
  path + (lang === 'en' ? '' : '?lang=' + lang);

export const demoPath = (lang: string, path = '/demo') => localPath(lang, path);

export function publicPageView(url: URL): string | null {
  const path = url.pathname.replace(/^\/(edit|view)\/[^/]+\/?$/, '/$1');
  return ['/', '/privacy', '/add', '/edit', '/view', '/settings', guidePath, ...demoPaths].includes(path)
    ? url.origin + path : null;
}
