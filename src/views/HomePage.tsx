import { Layout, type ConfigStatus } from './Layout.js';
import { getStrings, normalizeLang } from '../lib/i18n.js';

interface HomePageProps {
  lang: string;
  config: ConfigStatus;
}

export function HomePage({ lang, config }: HomePageProps) {
  const normLang = normalizeLang(lang);
  const s = getStrings(normLang);

  return (
    <Layout
      title={s.brand}
      lang={normLang}
      activeNav="home"
      config={config}
    >
      <section class="card hero-card">
        <p class="section-label">{s.heroBadge}</p>
        <h1>{s.landingTitle}</h1>
        <p class="lede">{s.landingLede}</p>

        <div class="choice-grid">
          <a id="registerComplaintBtn" class="choice-card choice-primary" href="/register">
            <span class="choice-title">{s.registerComplaintBtn}</span>
            <span class="choice-desc">{s.registerComplaintDesc}</span>
          </a>

          <a id="trackComplaintBtn" class="choice-card" href={`/track?lang=${encodeURIComponent(normLang)}`}>
            <span class="choice-title">{s.trackComplaintBtn}</span>
            <span class="choice-desc">{s.trackComplaintDesc}</span>
          </a>
        </div>
      </section>
    </Layout>
  );
}
