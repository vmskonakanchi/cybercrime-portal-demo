import { Layout, type ConfigStatus } from './Layout.js';
import { getStrings, normalizeLang } from '../lib/i18n.js';

interface SubmitPageProps {
  lang: string;
  config: ConfigStatus;
}

export function SubmitPage({ lang, config }: SubmitPageProps) {
  const normLang = normalizeLang(lang);
  const s = getStrings(normLang);

  return (
    <Layout
      title={s.submit.title}
      lang={normLang}
      activeNav="register"
      config={config}
      scriptSrc="/js/submit.js"
    >
      <div id="errorBanner" class="error-banner hidden" />

      <section id="verifyCard" class="card">
        <h1>{s.submit.title}</h1>
        <p class="muted">{s.submit.otpHint}</p>
        <div id="otpDisplay" class="otp-display">0000</div>
        <label for="otpInput">{s.submit.enterOtp}</label>
        <input id="otpInput" inputmode="numeric" maxlength={4} autocomplete="one-time-code" placeholder="0000" />
        <div class="stack" style="margin-top: 1rem;">
          <button id="verifyBtn" type="button" class="primary">
            {s.submit.submitBtn}
          </button>
        </div>
      </section>

      <section id="resultCard" class="card result hidden">
        <h1>{s.submit.submittedTitle}</h1>
        <p>{s.submit.ackLabel}</p>
        <div id="ackId" class="ack" />
        <div class="stack" style="margin-top: 1.25rem;">
          <a id="trackComplaintLink" class="btn-link primary" href={`/track?lang=${encodeURIComponent(normLang)}`}>
            {s.submit.trackBtn}
          </a>
          <button id="downloadBtn" type="button">
            {s.submit.downloadPdf}
          </button>
          <button id="downloadTextBtn" type="button" class="link-button">
            {s.submit.downloadText}
          </button>
          <button id="startOverBtn" type="button" class="link-button">
            {s.startOverBtn}
          </button>
        </div>
      </section>
    </Layout>
  );
}
