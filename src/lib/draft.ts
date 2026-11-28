export interface TransactionItem {
  dateTime?: string;
  amountInr?: number | string;
  mode?: string;
  transactionId?: string;
  fromAccountLast4?: string;
  toAccountOrUpi?: string;
}

export interface ComplaintDraft {
  complainant: {
    fullName: string;
    mobile: string;
  };
  incident: {
    category: string;
    subcategory: string;
    dateTime: string;
    platformOrApp: string;
    narrative: string;
  };
  suspect: {
    name: string;
    phone: string;
    upiId: string;
    bankAccount: string;
    websiteOrProfile: string;
  };
  transactions: TransactionItem[];
}

export interface DraftPatch {
  complainant?: Partial<ComplaintDraft['complainant']>;
  incident?: Partial<ComplaintDraft['incident']>;
  suspect?: Partial<ComplaintDraft['suspect']>;
  transactions?: TransactionItem[];
}

export function emptyDraft(): ComplaintDraft {
  return {
    complainant: { fullName: '', mobile: '' },
    incident: {
      category: 'online_financial_fraud',
      subcategory: '',
      dateTime: '',
      platformOrApp: '',
      narrative: '',
    },
    suspect: { name: '', phone: '', upiId: '', bankAccount: '', websiteOrProfile: '' },
    transactions: [],
  };
}

function setIfFilled(target: Record<string, unknown>, key: string, value: unknown) {
  if (value !== undefined && value !== null && value !== '') {
    target[key] = value;
  }
}

function mergeObject(base: Record<string, unknown>, patch: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...(base || {}) };
  for (const [key, value] of Object.entries(patch || {})) {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      out[key] = mergeObject(
        (out[key] as Record<string, unknown>) || {},
        value as Record<string, unknown>
      );
    } else {
      setIfFilled(out, key, value);
    }
  }
  return out;
}

export function mergeDraft(current?: DraftPatch | null, next?: DraftPatch | null): ComplaintDraft {
  const base = current || emptyDraft();
  const patch = next || {};
  const out = mergeObject(base as Record<string, unknown>, patch as Record<string, unknown>) as unknown as ComplaintDraft;

  if (Array.isArray(patch.transactions)) {
    const txs = Array.isArray(out.transactions) ? out.transactions.slice() : [];
    patch.transactions.forEach((tx, index) => {
      if (tx && typeof tx === 'object') {
        txs[index] = { ...(txs[index] || {}), ...tx };
      }
    });
    out.transactions = txs.filter((tx) => tx && Object.values(tx).some(Boolean));
  } else if (!Array.isArray(out.transactions)) {
    out.transactions = [];
  }

  return out;
}

export function normalizeDraft(raw?: DraftPatch | null): ComplaintDraft {
  return mergeDraft(emptyDraft(), raw || {});
}

export function makeAcknowledgementId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `CMP-${suffix}`;
}

export function renderComplaintText(draft: DraftPatch): string {
  const d = normalizeDraft(draft);
  const c = d.complainant;
  const i = d.incident;
  const s = d.suspect;
  const lines = [
    'CYBERCRIME COMPLAINT DRAFT (MOCK PROTOTYPE)',
    '=============================================',
    '',
    'Complainant',
    `  Full name: ${c.fullName || 'Not provided'}`,
    `  Mobile: ${c.mobile || 'Not provided'}`,
    '',
    'Incident',
    `  Category: ${i.category || 'online_financial_fraud'}`,
    `  Subcategory: ${i.subcategory || 'Not provided'}`,
    `  Date/time: ${i.dateTime || 'Not provided'}`,
    `  Platform/app: ${i.platformOrApp || 'Not provided'}`,
    `  Narrative: ${i.narrative || 'Not provided'}`,
    '',
    'Suspect',
    `  Name: ${s.name || 'Not provided'}`,
    `  Phone: ${s.phone || 'Not provided'}`,
    `  UPI ID: ${s.upiId || 'Not provided'}`,
    `  Bank account: ${s.bankAccount || 'Not provided'}`,
    `  Website/profile: ${s.websiteOrProfile || 'Not provided'}`,
    '',
    'Transactions',
  ];

  const txs = Array.isArray(d.transactions) && d.transactions.length > 0 ? d.transactions : [{}];
  txs.forEach((tx, index) => {
    lines.push(
      `  ${index + 1}. Amount: ${tx.amountInr || 'Not provided'} | Mode: ${tx.mode || 'Not provided'}`,
      `     Date/time: ${tx.dateTime || 'Not provided'} | Transaction ID: ${tx.transactionId || 'Not provided'}`,
      `     From: ${tx.fromAccountLast4 || 'Not provided'} | To: ${tx.toAccountOrUpi || 'Not provided'}`
    );
  });

  lines.push(
    '',
    'This is a synthetic prototype draft for the Wispr x Scaler hackathon.',
    'It is not filed with any government system and contains no real personal data.'
  );

  return lines.join('\n');
}
