import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { I18nProvider, home, locales, messages, type Language } from '../src/i18n';
import Welcome from '../src/pages/Welcome';
import Privacy from '../src/pages/Privacy';

const site = 'https://ig-friends-tracker.vercel.app';
const langs = Object.keys(locales) as Language[];
const alternatives = [...langs.map(lang => ({ tag: locales[lang].tag, href: site + home(lang) })),
  { tag: 'x-default', href: site + '/' }];

export function render(lang: Language, privacy = false) {
  const copy = messages[lang];
  const path = privacy ? '/privacy' : home(lang);
  const title = privacy ? copy['privacy.title'] + ' · IG Friends Tracker' : copy['meta.title'];
  const description = copy[privacy ? 'privacy.whatBody' : 'meta.description'];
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
    {!privacy && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />}
  </>);
  const body = renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <I18nProvider initial={lang}>
        {privacy ? <Privacy /> : <Welcome handleLogin={() => {}} />}
      </I18nProvider>
    </MemoryRouter>
  );
  return { head, body, tag: locales[lang].tag, canonical };
}

export { langs };
