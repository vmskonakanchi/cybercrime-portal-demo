import { Layout, type ConfigStatus } from './Layout.js';
import { getStrings, normalizeLang } from '../lib/i18n.js';

interface EvidencePageProps {
  lang: string;
  config: ConfigStatus;
}

export function EvidencePage({ lang, config }: EvidencePageProps) {
  const normLang = normalizeLang(lang);
  const s = getStrings(normLang);

  return (
    <Layout
      title={s.evidence.title}
      lang={normLang}
      activeNav="register"
      config={config}
      scriptSrc="/js/evidence.js"
    >
      <div id="errorBanner" class="error-banner hidden" />

      <section class="card">
        <h1>{s.evidence.title}</h1>
        <p id="evidencePrompt" class="lede">{s.evidence.prompt}</p>
        <div class="row">
          <button id="speakEvidenceBtn" type="button" class="secondary-sm">
            {s.evidence.hearQuestion}
          </button>
        </div>
        <p id="speakingStatus" class="status-line muted" aria-live="polite" />
      </section>

      <section class="card">
        <div class="stack">
          <button id="cameraBtn" type="button" class="primary">
            {s.evidence.takePhoto}
          </button>
          <button id="uploadBtn" type="button">
            {s.evidence.uploadFile}
          </button>
          <input id="cameraInput" class="hidden" type="file" accept="image/*" capture="environment" />
          <input id="uploadInput" class="hidden" type="file" accept="image/*,application/pdf" multiple />
        </div>
      </section>

      <section class="card">
        <h2>{s.evidence.yourEvidence}</h2>
        <div id="evidenceList" />
        <p id="emptyEvidence" class="muted">{s.evidence.empty}</p>
      </section>

      <div class="stack">
        <button id="continueBtn" type="button" class="primary">
          {s.evidence.continueReview}
        </button>
        <div class="row">
          <a class="link-button" href={`/register?lang=${encodeURIComponent(normLang)}`}>
            {s.evidence.backToStory}
          </a>
          <button id="startOverBtn" type="button" class="link-button">
            {s.startOverBtn}
          </button>
        </div>
      </div>

      <div id="loadingOverlay" class="loading-overlay hidden">
        <div class="loading-card">
          <span class="spinner spinner--large" aria-hidden="true" />
          <p id="loadingMessage" class="loading-message">{s.evidence.readingReceipt}</p>
        </div>
      </div>
    </Layout>
  );
}
