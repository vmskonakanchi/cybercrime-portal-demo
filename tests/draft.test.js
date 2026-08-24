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
  const merged = mergeDraft(emptyDraft(), {
    complainant: { fullName: 'Rahul Sharma', mobile: '9876543210' },
    incident: { narrative: 'Paid on WhatsApp for vaccines' },
  });
  assert.equal(merged.complainant.fullName, 'Rahul Sharma');
  assert.equal(merged.complainant.mobile, '9876543210');
  assert.equal(merged.incident.narrative, 'Paid on WhatsApp for vaccines');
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

test('renderComplaintText omits email, state, and address', () => {
  const text = renderComplaintText(emptyDraft());
  assert.doesNotMatch(text, /Email:/);
  assert.doesNotMatch(text, /State:/);
  assert.doesNotMatch(text, /Address:/);
});
