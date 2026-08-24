import {
  getEvidence,
  getSession,
  saveSession,
} from './store.js';
import {
  getSessionId,
  goTo,
  hideError,
  showError,
  startOver,
} from './shared.js';

const els = {
  errorBanner: document.getElementById('errorBanner'),
  form: document.getElementById('reviewForm'),
  fieldsRoot: document.getElementById('fieldsRoot'),
  saveBtn: document.getElementById('saveBtn'),
  startOverBtn: document.getElementById('startOverBtn'),
};

const GROUPS = [
  {
    title: 'Complainant',
    fields: [
      { path: 'complainant.fullName', label: 'Full name' },
      { path: 'complainant.mobile', label: 'Mobile number' },
    ],
  },
  {
    title: 'Incident',
    fields: [
      { path: 'incident.dateTime', label: 'Date and time' },
      { path: 'incident.platformOrApp', label: 'Platform / app' },
      {
        path: 'incident.subcategory',
        label: 'Subcategory',
        type: 'select',
        options: ['upi', 'bank', 'wallet', 'merchant', 'vishing', 'other'],
      },
      { path: 'incident.narrative', label: 'What happened?', type: 'textarea' },
    ],
  },
  {
    title: 'Suspect',
    fields: [
      { path: 'suspect.name', label: 'Name' },
      { path: 'suspect.phone', label: 'Phone' },
      { path: 'suspect.upiId', label: 'UPI ID' },
      { path: 'suspect.bankAccount', label: 'Bank account' },
      { path: 'suspect.websiteOrProfile', label: 'Website / profile' },
    ],
  },
];

const TRANSACTION_FIELDS = [
  { path: 'dateTime', label: 'Date and time' },
  { path: 'amountInr', label: 'Amount (Rs)', type: 'number' },
  { path: 'mode', label: 'Mode' },
  { path: 'transactionId', label: 'Transaction ID' },
  { path: 'fromAccountLast4', label: 'From account (last 4)' },
  { path: 'toAccountOrUpi', label: 'To account / UPI' },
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
      optionEl.textContent = option;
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
  title.textContent = 'Transactions';
  els.fieldsRoot.appendChild(title);

  const list = document.createElement('div');
  list.id = 'transactionList';
  els.fieldsRoot.appendChild(list);

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.textContent = '+ Add transaction';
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
    remove.textContent = 'Remove transaction';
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
    const session = await getSession(getSessionId());
    if (!session) {
      goTo('index.html');
      return;
    }
    collectForm(session.draft);
    session.currentStep = 'review';
    await saveSession(session);
    goTo('submit.html', session.id);
  } catch (error) {
    showError(els.errorBanner, error.message || 'Could not save the review.');
  }
});

els.startOverBtn.addEventListener('click', startOver);

async function init() {
  const session = await getSession(getSessionId());
  if (!session) {
    goTo('index.html');
    return;
  }
  renderGroups(session.draft);
  renderTransactions(session.draft);

  const evidence = await getEvidence(session.id);
  const note = document.createElement('p');
  note.className = 'muted';
  note.textContent = `${evidence.length} evidence item(s) attached.`;
  els.fieldsRoot.appendChild(note);
}

init();
