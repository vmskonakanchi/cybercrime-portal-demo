import {
  createSession,
  getEvidence,
  getSession,
  saveSession,
} from './store.js';
import {
  getBootstrap,
  getSessionId,
  goTo,
  hideError,
  setSessionId,
  showError,
  startOver,
} from './shared.js';

const { lang, strings } = getBootstrap();
const f = strings.fields;

const els = {
  errorBanner: document.getElementById('errorBanner'),
  form: document.getElementById('reviewForm'),
  fieldsRoot: document.getElementById('fieldsRoot'),
  startOverBtn: document.getElementById('startOverBtn'),
};

const GROUPS = [
  {
    title: f.complainant,
    fields: [
      { path: 'complainant.fullName', label: f.fullName },
      { path: 'complainant.mobile', label: f.mobile },
    ],
  },
  {
    title: f.incident,
    fields: [
      { path: 'incident.dateTime', label: f.dateTime },
      { path: 'incident.platformOrApp', label: f.platformOrApp },
      {
        path: 'incident.subcategory',
        label: f.subcategory,
        type: 'select',
        options: ['upi', 'bank', 'wallet', 'merchant', 'vishing', 'other'],
      },
      { path: 'incident.narrative', label: f.narrative, type: 'textarea' },
    ],
  },
  {
    title: f.suspect,
    fields: [
      { path: 'suspect.name', label: f.suspectName },
      { path: 'suspect.phone', label: f.suspectPhone },
      { path: 'suspect.upiId', label: f.suspectUpi },
      { path: 'suspect.bankAccount', label: f.suspectBank },
      { path: 'suspect.websiteOrProfile', label: f.suspectWebsite },
    ],
  },
];

const TRANSACTION_FIELDS = [
  { path: 'dateTime', label: f.dateTime },
  { path: 'amountInr', label: f.amountInr, type: 'number' },
  { path: 'mode', label: f.mode },
  { path: 'transactionId', label: f.transactionId },
  { path: 'fromAccountLast4', label: f.fromAccountLast4 },
  { path: 'toAccountOrUpi', label: f.toAccountOrUpi },
];

function getPath(object, path) {
  return path.split('.').reduce((value, key) => value?.[key], object) ?? '';
}

function setPath(object, path, value) {
  const keys = path.split('.');
  let target = object;
  for (let i = 0; i < keys.length - 1; i += 1) {
    target[keys[i]] = target[keys[i]] || {};
    target = target[keys[i]];
  }
  target[keys[keys.length - 1]] = value;
}

function createField(config, value) {
  const wrap = document.createElement('div');
  const label = document.createElement('label');
  label.textContent = config.label;
  wrap.appendChild(label);

  if (config.type === 'select') {
    const select = document.createElement('select');
    select.name = config.path;
    for (const option of config.options) {
      const optionEl = document.createElement('option');
      optionEl.value = option;
      optionEl.textContent = option.toUpperCase();
      select.appendChild(optionEl);
    }
    select.value = value || '';
    wrap.appendChild(select);
  } else if (config.type === 'textarea') {
    const textarea = document.createElement('textarea');
    textarea.name = config.path;
    textarea.value = value || '';
    wrap.appendChild(textarea);
  } else {
    const input = document.createElement('input');
    input.name = config.path;
    input.type = config.type || 'text';
    input.value = value ?? '';
    wrap.appendChild(input);
  }

  return wrap;
}

function renderGroups(draft) {
  for (const group of GROUPS) {
    const title = document.createElement('h2');
    title.textContent = group.title;
    els.fieldsRoot.appendChild(title);
    for (const field of group.fields) {
      els.fieldsRoot.appendChild(createField(field, getPath(draft, field.path)));
    }
  }
}

function renderTransactions(draft) {
  const title = document.createElement('h2');
  title.textContent = f.transactions;
  els.fieldsRoot.appendChild(title);

  const list = document.createElement('div');
  list.id = 'transactionList';
  els.fieldsRoot.appendChild(list);

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.textContent = strings.review.addTransaction;
  addBtn.addEventListener('click', () => {
    draft.transactions.push({});
    renderTransactionList(draft.transactions);
  });
  els.fieldsRoot.appendChild(addBtn);

  renderTransactionList(draft.transactions);
}

function renderTransactionList(transactions) {
  const list = document.getElementById('transactionList');
  list.replaceChildren();
  if (transactions.length === 0) transactions.push({});

  transactions.forEach((tx, index) => {
    const card = document.createElement('div');
    card.className = 'card';
    for (const field of TRANSACTION_FIELDS) {
      const wrap = document.createElement('div');
      const label = document.createElement('label');
      label.textContent = field.label;
      const input = document.createElement('input');
      input.dataset.txIndex = index;
      input.dataset.field = field.path;
      input.type = field.type || 'text';
      input.value = tx[field.path] ?? '';
      wrap.append(label, input);
      card.appendChild(wrap);
    }
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.style.marginTop = '0.75rem';
    remove.textContent = strings.review.removeTransaction;
    remove.addEventListener('click', () => {
      transactions.splice(index, 1);
      renderTransactionList(transactions);
    });
    card.appendChild(remove);
    list.appendChild(card);
  });
}

function collectForm(draft) {
  const data = new FormData(els.form);
  for (const group of GROUPS) {
    for (const field of group.fields) {
      setPath(draft, field.path, String(data.get(field.path) || '').trim());
    }
  }

  const txs = [];
  els.form.querySelectorAll('[data-tx-index]').forEach((input) => {
    const index = Number(input.dataset.txIndex);
    const field = input.dataset.field;
    if (!txs[index]) txs[index] = {};
    const value = input.value.trim();
    if (value !== '') {
      txs[index][field] = field === 'amountInr' ? Number(value) : value;
    }
  });
  draft.transactions = txs.filter((tx) => tx && Object.keys(tx).length > 0);
}

els.form.addEventListener('submit', async (event) => {
  event.preventDefault();
  hideError(els.errorBanner);
  try {
    let session = await getSession(getSessionId());
    if (!session) {
      session = await createSession({ languageCode: lang });
      setSessionId(session.id);
    }
    collectForm(session.draft);
    session.currentStep = 'review';
    await saveSession(session);
    goTo('/submit', session.id, lang);
  } catch (error) {
    showError(els.errorBanner, error.message || 'Could not save the review.');
  }
});

els.startOverBtn.addEventListener('click', () => startOver(lang));

async function init() {
  let session = await getSession(getSessionId());
  if (!session) {
    session = await createSession({ languageCode: lang });
    setSessionId(session.id);
  }
  renderGroups(session.draft);
  renderTransactions(session.draft);

  const evidence = await getEvidence(session.id);
  const note = document.createElement('p');
  note.className = 'muted';
  note.style.marginTop = '0.75rem';
  note.textContent = `${evidence.length} ${strings.review.evidenceCountSuffix}`;
  els.fieldsRoot.appendChild(note);
}

init();
