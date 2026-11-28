import test from 'node:test';
import assert from 'node:assert/strict';
import {
  emptyDraft,
  mergeDraft,
  makeAcknowledgementId,
  renderComplaintText,
} from '../src/lib/draft.js';

test('emptyDraft returns the expected shape', () => {
  const draft = emptyDraft();
  assert.equal(draft.incident.category, 'online_financial_fraud');
  assert.deepEqual(draft.transactions, []);
});

test('complainant keeps only name and mobile', () => {
  const draft = emptyDraft();
  assert.deepEqual(Object.keys(draft.complainant), ['fullName', 'mobile']);
});

test('mergeDraft preserves existing values and fills new ones', () => {
  const first = mergeDraft(emptyDraft(), {
    complainant: { fullName: 'Rahul Sharma', mobile: '9876543210' },
    incident: { narrative: 'Paid on WhatsApp for vaccines' },
  });
  const second = mergeDraft(first, {
    complainant: { fullName: '', mobile: '' },
    suspect: { upiId: 'sanju.vet@okaxis' },
  });
  assert.equal(second.complainant.fullName, 'Rahul Sharma');
  assert.equal(second.complainant.mobile, '9876543210');
  assert.equal(second.suspect.upiId, 'sanju.vet@okaxis');
});

test('makeAcknowledgementId returns CMP-XXXXXX', () => {
  assert.match(makeAcknowledgementId(), /^CMP-[A-Z2-9]{6}$/);
});

test('renderComplaintText includes key sections', () => {
  const text = renderComplaintText(emptyDraft());
  assert.match(text, /CYBERCRIME COMPLAINT DRAFT/);
  assert.match(text, /Complainant/);
  assert.match(text, /Transactions/);
});
