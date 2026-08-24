export function emptyDraft() {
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

function setIfFilled(target, key, value) {
  if (value !== undefined && value !== null && value !== '') {
    target[key] = value;
  }
}

function mergeObject(base, patch) {
  const out = { ...(base || {}) };
  for (const [key, value] of Object.entries(patch || {})) {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      out[key] = mergeObject(out[key], value);
    } else {
      setIfFilled(out, key, value);
    }
  }
  return out;
}

export function mergeDraft(current, next) {
  const base = current || emptyDraft();
  const patch = next || {};
  const out = mergeObject(base, patch);

  if (Array.isArray(patch.transactions)) {
    const txs = Array.isArray(out.transactions) ? out.transactions.slice() : [];
    patch.transactions.forEach((tx, index) => {
      if (tx && typeof tx === 'object') {
        txs[index] = { ...(txs[index] || {}), ...tx };
      }
    });
    out.transactions = txs.filter((tx) => tx && Object.values(tx).some(Boolean));
  }

  return out;
}

export function normalizeDraft(raw) {
  return mergeDraft(emptyDraft(), raw || {});
}

export function makeAcknowledgementId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `CMP-${suffix}`;
}

export function renderComplaintText(draft) {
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
    'This is a synthetic prototype draft for the Build What Moves India hackathon.',
    'It is not filed with any government system and contains no real personal data.'
  );

  return lines.join('\n');
}
