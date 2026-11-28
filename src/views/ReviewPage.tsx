import { Layout, type ConfigStatus } from './Layout.js';
import { getStrings, normalizeLang } from '../lib/i18n.js';

interface ReviewPageProps {
  lang: string;
  config: ConfigStatus;
}

export function ReviewPage({ lang, config }: ReviewPageProps) {
  const normLang = normalizeLang(lang);
  const s = getStrings(normLang);

  return (
    <Layout
      title={s.review.title}
      lang={normLang}
      activeNav="register"
      config={config}
      scriptSrc="/js/review.js"
    >
      <div id="errorBanner" class="error-banner hidden" />

      <section class="card">
        <h1>{s.review.title}</h1>
        <p class="muted">{s.review.subtitle}</p>
        <form id="reviewForm">
          <div id="fieldsRoot" />
          <button id="saveBtn" class="primary" type="submit" style="margin-top: 1.25rem; width: 100%;">
            {s.review.continueSubmit}
          </button>
        </form>
      </section>

      <div class="row">
        <a class="link-button" href={`/evidence?lang=${encodeURIComponent(normLang)}`}>
          {s.evidence.title}
        </a>
        <button id="startOverBtn" type="button" class="link-button">
          {s.startOverBtn}
        </button>
      </div>
    </Layout>
  );
}
