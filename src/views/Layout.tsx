import type { Child } from 'hono/jsx';
import { getStrings, normalizeLang } from '../lib/i18n.js';

export interface ConfigStatus {
  sarvamConfigured: boolean;
  openrouterConfigured: boolean;
}

interface LayoutProps {
  title: string;
  lang: string;
  activeNav: 'home' | 'register' | 'track';
  config: ConfigStatus;
  scriptSrc?: string;
  children: Child;
}

export function Layout({ title, lang, activeNav, config, scriptSrc, children }: LayoutProps) {
  const normLang = normalizeLang(lang);
  const strings = getStrings(normLang);
  const missingKeys: string[] = [];
  if (!config.sarvamConfigured) missingKeys.push('SARVAM_API_KEY: key not set');
  if (!config.openrouterConfigured) missingKeys.push('OPENROUTER_API_KEY: key not set');

  const bootstrapData = JSON.stringify({
    lang: normLang,
    strings,
    config,
  }).replace(/</g, '\\u003c');

  return (
    <html lang={normLang.split('-')[0]}>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Voice-first cybercrime complaint portal with free-form voice intake, receipt extraction, and complaint tracking" />
        <title>{`${title} — ${strings.brand}`}</title>
        <link rel="stylesheet" href="/css/app.css" />
      </head>
      <body>
        <header class="site-header">
          <div class="wrap header-inner">
            <a class="brand" href="/">
              <span>🎙️ {strings.brand}</span>
            </a>
            <nav class="nav-links" aria-label="Primary">
              <a
                class={`nav-link${activeNav === 'register' ? ' active' : ''}`}
                href="/register"
              >
                {strings.navReport}
              </a>
              <a
                class={`nav-link${activeNav === 'track' ? ' active' : ''}`}
                href={`/track?lang=${encodeURIComponent(normLang)}`}
              >
                {strings.navTrack}
              </a>
            </nav>
          </div>
        </header>

        <main class="wrap">
          {missingKeys.length > 0 && (
            <div class="notice-banner" role="status">
              <strong>{missingKeys.join(' · ')}</strong>
              <p class="notice-sub">{strings.keyNotSetBanner}</p>
            </div>
          )}
          {children}
        </main>

        <footer class="site-footer">
          <div class="wrap">{strings.footerDisclaimer}</div>
        </footer>

        <script
          id="appBootstrap"
          type="application/json"
          dangerouslySetInnerHTML={{ __html: bootstrapData }}
        />
        {scriptSrc && <script type="module" src={scriptSrc} />}
      </body>
    </html>
  );
}
