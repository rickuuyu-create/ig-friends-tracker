import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { I18nProvider, locales, messages, type Language } from '../src/i18n';
import Demo from '../src/pages/Demo';
import { guidePath, localPath } from '../src/lib/publicPages';
import ShareHelp from '../src/pages/ShareHelp';
import Welcome from '../src/pages/Welcome';
import Privacy from '../src/pages/Privacy';

const site = 'https://ig-friends-tracker.vercel.app';
const langs = Object.keys(locales) as Language[];

export function render(lang: Language, page: 'index' | 'privacy' | 'demo' | 'guide') {
  const privacy = page === 'privacy';
  const demo = page === 'demo';
  const guide = page === 'guide';
  const pagePath = (code: Language) => localPath(code, demo ? '/demo' : guide ? guidePath : '/');
  const alternatives = [...langs.map(code => ({ tag: locales[code].tag, href: site + pagePath(code) })),
    { tag: 'x-default', href: site + pagePath('en') }];
  const copy = messages[lang];
  const path = privacy ? '/privacy' : pagePath(lang);
  const title = privacy ? copy['privacy.title'] + ' · IG Friends Tracker'
    : demo ? copy['demo.title'] + ' · IG Friends Tracker'
    : guide ? copy['guide.title'] + ' · IG Friends Tracker' : copy['meta.title'];
  const description = copy[privacy ? 'privacy.whatBody' : demo ? 'demo.description' : guide ? 'guide.description' : 'meta.description'];
  const canonical = site + path;
  const schema = {
    '@context': 'https://schema.org', '@type': 'SoftwareApplication',
    name: 'IG Friends Tracker', url: canonical, description,
    applicationCategory: 'ProductivityApplication', operatingSystem: 'Web browser, iOS, Android',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    isAccessibleForFree: true, inLanguage: locales[lang].tag,
  };
  const head = renderToStaticMarkup(<>
    <title>{title}</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={canonical} />
    <meta property="og:url" content={canonical} />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta name="twitter:title" content={title} />
    <meta name="twitter:description" content={description} />
    {!privacy && alternatives.map(({ tag, href }) =>
      <link key={tag} rel="alternate" hrefLang={tag} href={href} />)}
    {demo && <meta name="robots" content="noindex" />}
    {page === 'index' && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />}
  </>);
  const body = renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <I18nProvider initial={lang}>
        {privacy ? <Privacy /> : demo ? <Demo /> : guide ? <ShareHelp /> : <Welcome handleLogin={() => {}} />}
      </I18nProvider>
    </MemoryRouter>
  );
  return { head, body, tag: locales[lang].tag, canonical };
}

export { langs };
