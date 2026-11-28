import { Layout, type ConfigStatus } from './Layout.js';
import { getStrings, normalizeLang } from '../lib/i18n.js';
import { STATUS_FLOW, type ComplaintRecord } from '../lib/complaintsStore.js';

interface TrackPageProps {
  lang: string;
  config: ConfigStatus;
  queryId?: string;
  complaint?: ComplaintRecord | null;
  recent?: ComplaintRecord[];
  searched?: boolean;
}

export function TrackPage({
  lang,
  config,
  queryId = '',
  complaint = null,
  recent = [],
  searched = false,
}: TrackPageProps) {
  const normLang = normalizeLang(lang);
  const s = getStrings(normLang);

  return (
    <Layout
      title={s.track.title}
      lang={normLang}
      activeNav="track"
      config={config}
      scriptSrc="/js/track.js"
    >
      <section class="card">
        <h1>{s.track.title}</h1>
        <p class="muted">{s.track.subtitle}</p>
        <form id="trackSearchForm" method="get" action="/track" class="row">
          <input type="hidden" name="lang" value={normLang} />
          <input
            id="trackIdInput"
            name="id"
            value={queryId}
            placeholder={s.track.searchPlaceholder}
            style="flex: 1; min-width: 180px; text-transform: uppercase;"
          />
          <button type="submit" class="primary">
            {s.track.searchBtn}
          </button>
        </form>
      </section>

      {searched && !complaint && (
        <div id="trackNotFound" class="error-banner">
          {s.track.notFound}
        </div>
      )}

      {complaint && (
        <section id="trackedComplaintCard" class="card" data-ack-id={complaint.acknowledgementId}>
          <div class="row" style="justify-content: space-between; align-items: baseline;">
            <div>
              <p class="section-label" style="margin-bottom: 0.25rem;">{s.track.statusLabel}</p>
              <div class="ack" style="text-align: left;">{complaint.acknowledgementId}</div>
            </div>
            <span id="statusBadge" class={`status-pill status-${complaint.status}`}>
              {s.track.statuses[complaint.status]}
            </span>
          </div>

          <p class="muted" style="margin-top: 0.5rem;">
            {s.track.filedAt}: {new Date(complaint.submittedAt).toLocaleString()} · {s.track.evidenceCount}: {complaint.evidence.length}
          </p>

          <h2>{s.track.timelineHeading}</h2>
          <ol id="statusTimeline" class="timeline">
            {STATUS_FLOW.map((stepStatus) => {
              const hit = complaint.timeline.find((t) => t.status === stepStatus);
              const done = Boolean(hit);
              const active = complaint.status === stepStatus;
              return (
                <li
                  key={stepStatus}
                  class={`timeline-item${done ? ' done' : ''}${active ? ' active' : ''}`}
                >
                  <div class="timeline-title">{s.track.statuses[stepStatus]}</div>
                  {hit && (
                    <div class="timeline-meta muted">
                      {new Date(hit.at).toLocaleString()} — {hit.note}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>

          <div class="row" style="margin: 1rem 0;">
            {complaint.status !== 'resolved' && (
              <button id="advanceStatusBtn" type="button">
                {s.track.advanceDemoStatus}
              </button>
            )}
            <button id="trackDownloadPdfBtn" type="button" class="primary">
              {s.submit.downloadPdf}
            </button>
            <button id="trackDownloadTextBtn" type="button" class="link-button">
              {s.submit.downloadText}
            </button>
          </div>

          <h2>{s.fields.incident}</h2>
          <dl class="detail-list">
            <dt>{s.fields.fullName}</dt>
            <dd>{complaint.draft.complainant.fullName || s.notProvided}</dd>
            <dt>{s.fields.mobile}</dt>
            <dd>{complaint.draft.complainant.mobile || s.notProvided}</dd>
            <dt>{s.fields.dateTime}</dt>
            <dd>{complaint.draft.incident.dateTime || s.notProvided}</dd>
            <dt>{s.fields.platformOrApp}</dt>
            <dd>{complaint.draft.incident.platformOrApp || s.notProvided}</dd>
            <dt>{s.fields.narrative}</dt>
            <dd>{complaint.draft.incident.narrative || s.notProvided}</dd>
            <dt>{s.fields.suspect}</dt>
            <dd>
              {[
                complaint.draft.suspect.name,
                complaint.draft.suspect.phone,
                complaint.draft.suspect.upiId,
                complaint.draft.suspect.bankAccount,
                complaint.draft.suspect.websiteOrProfile,
              ]
                .filter(Boolean)
                .join(' · ') || s.notProvided}
            </dd>
          </dl>

          <h2>{s.fields.transactions}</h2>
          {complaint.draft.transactions.length === 0 ? (
            <p class="muted">{s.notProvided}</p>
          ) : (
            <div class="stack">
              {complaint.draft.transactions.map((tx, idx) => (
                <div key={idx} class="evidence-card" style="flex-direction: column; gap: 0.25rem;">
                  <strong>
                    #{idx + 1} · {tx.amountInr ? `₹${tx.amountInr}` : s.notProvided} ({tx.mode || s.notProvided})
                  </strong>
                  <span class="muted">
                    {s.fields.transactionId}: {tx.transactionId || s.notProvided} · {s.fields.toAccountOrUpi}: {tx.toAccountOrUpi || s.notProvided}
                  </span>
                </div>
              ))}
            </div>
          )}

          {complaint.evidence.length > 0 && (
            <>
              <h2>{s.evidence.yourEvidence}</h2>
              <ul class="muted">
                {complaint.evidence.map((ev, idx) => (
                  <li key={idx}>
                    {ev.fileName} {ev.caption ? `— ${ev.caption}` : ''}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      <section class="card">
        <h2>{s.track.recentHeading}</h2>
        {recent.length === 0 ? (
          <p class="muted">{s.track.noComplaints}</p>
        ) : (
          <div class="stack">
            {recent.map((item) => (
              <a
                key={item.acknowledgementId}
                class="recent-row"
                href={`/track?id=${encodeURIComponent(item.acknowledgementId)}&lang=${encodeURIComponent(normLang)}`}
              >
                <div>
                  <strong>{item.acknowledgementId}</strong>
                  <div class="muted" style="font-size: 0.85rem;">
                    {item.draft.complainant.fullName || s.notProvided} · {new Date(item.submittedAt).toLocaleDateString()}
                  </div>
                </div>
                <span class={`status-pill status-${item.status}`}>
                  {s.track.statuses[item.status]}
                </span>
              </a>
            ))}
          </div>
        )}
      </section>
    </Layout>
  );
}
