import { Layout, type ConfigStatus } from './Layout.js';
import { getStrings, LANGUAGE_OPTIONS, normalizeLang } from '../lib/i18n.js';

interface RegisterPageProps {
  lang: string;
  autoDetect: boolean;
  config: ConfigStatus;
}

export function RegisterPage({ lang, autoDetect, config }: RegisterPageProps) {
  const normLang = normalizeLang(lang);
  const s = getStrings(normLang);

  return (
    <Layout
      title={s.navReport}
      lang={normLang}
      activeNav="register"
      config={config}
      scriptSrc="/js/intake.js"
    >
      <section id="intakeCard" class="card" data-initial-auto={autoDetect ? 'true' : 'false'}>
        <div class="row" style="justify-content: space-between; margin-bottom: 0.65rem;">
          <p id="heroBadgeText" class="section-label" style="margin: 0;">{s.heroBadge}</p>
          <select id="langOverrideSelect" class="lang-override" aria-label={s.chooseLanguageLabel}>
            <option value="auto" selected={autoDetect}>{s.autoDetectLabel}</option>
            {LANGUAGE_OPTIONS.map((option) => (
              <option
                key={option.code}
                value={option.code}
                selected={!autoDetect && option.code === normLang}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div id="errorBanner" class="error-banner hidden" />
        <h1 id="heroTitleText">{s.heroTitle}</h1>
        <p id="heroLedeText" class="lede">{s.heroLede}</p>

        <div id="promptBox" class="prompt-box">
          <div id="clarificationBadge" class="progress hidden">{s.clarificationBadge}</div>
          <div id="promptText" class="prompt">{s.openPrompt}</div>
          <div class="row">
            <button id="hearPromptBtn" type="button" class="secondary-sm">
              {s.evidence.hearQuestion}
            </button>
            <button id="startOverBtn" type="button" class="link-button">
              {s.startOverBtn}
            </button>
          </div>
        </div>

        <div id="micPickerWrap" class="mic-picker hidden">
          <label id="micLabelText" for="micSelect" class="mic-label">{s.microphoneLabel}</label>
          <select id="micSelect" />
        </div>

        <div class="record-wrap">
          <button id="recordBtn" type="button" class="record">
            {s.tapToSpeak}
          </button>
        </div>
        <div id="micMeterWrap" class="mic-meter hidden" aria-hidden="true">
          <div id="micMeterBar" class="mic-meter-bar" />
        </div>
        <div id="recordingStatus" class="status-line muted" aria-live="polite" />

        <div id="turnLoader" class="turn-loader hidden" role="status" aria-live="polite">
          <span class="spinner" aria-hidden="true" />
          <span id="turnLoaderText">{s.extracting}</span>
        </div>

        <details class="text-fallback">
          <summary id="orTypeSummary">{s.orTypeLabel}</summary>
          <div class="stack" style="margin-top: 0.65rem;">
            <textarea
              id="manualTranscriptInput"
              rows={3}
              placeholder={s.textPlaceholder}
            />
            <div class="row">
              <button id="submitTextBtn" type="button" class="primary">
                {s.submitTextBtn}
              </button>
              <button id="skipQuestionsBtn" type="button" class="link-button">
                {s.skipClarificationBtn}
              </button>
            </div>
          </div>
        </details>

        <div id="transcriptCard" class="transcript hidden" aria-live="polite">
          <strong id="heardHeadingText" class="transcript-label">{s.heardHeading}</strong>
          <p id="transcriptText" style="margin: 0.25rem 0 0;" />
        </div>
      </section>

      <section id="confirmationCard" class="card hidden">
        <div id="confirmErrorBanner" class="error-banner hidden" />
        <h2 id="confirmHeadingText">{s.confirmHeading}</h2>
        <p id="confirmHintText" class="muted" style="margin-bottom: 0.35rem;">{s.confirmHint}</p>
        <p id="fieldVoiceHintText" class="muted" style="font-size: 0.88rem;">{s.fieldVoiceHint}</p>

        <div id="summaryBox" class="summary-callout hidden">
          <p id="summaryText" style="margin: 0 0 0.5rem;" />
          <button id="hearSummaryBtn" type="button" class="secondary-sm">
            {s.hearSummaryBtn}
          </button>
        </div>

        <form id="confirmForm">
          <div id="extractedSummaryRoot" class="confirm-form-grid" />

          <div class="receipt-section">
            <h3 id="receiptHeadingText" style="margin: 1.25rem 0 0.35rem;">{s.evidence.title}</h3>
            <p id="receiptPromptText" class="muted" style="font-size: 0.92rem; margin-bottom: 0.75rem;">
              {s.evidence.prompt}
            </p>
            <div class="row" style="margin-bottom: 0.75rem;">
              <button id="cameraBtn" type="button">
                {s.evidence.takePhoto}
              </button>
              <button id="uploadBtn" type="button">
                {s.evidence.uploadFile}
              </button>
              <input id="cameraInput" class="hidden" type="file" accept="image/*" capture="environment" />
              <input id="uploadInput" class="hidden" type="file" accept="image/*,application/pdf" multiple />
            </div>
            <div id="evidenceList" />
            <p id="emptyEvidence" class="muted" style="font-size: 0.9rem;">{s.evidence.empty}</p>
          </div>

          <div class="stack" style="margin-top: 1.25rem;">
            <button id="confirmContinueBtn" type="submit" class="primary">
              {s.review.continueSubmit}
            </button>
            <div class="row">
              <button id="addMoreBtn" type="button">
                {s.addMoreDetailsBtn}
              </button>
              <button id="confirmStartOverBtn" type="button" class="link-button">
                {s.startOverBtn}
              </button>
            </div>
          </div>
        </form>
      </section>
    </Layout>
  );
}
