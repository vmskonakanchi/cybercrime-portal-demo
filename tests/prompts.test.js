import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STEP_ORDER,
  SUPPORTED_LANGUAGES,
  getNextStep,
  getPromptForStep,
  isStepComplete,
} from '../src/lib/prompts.js';

const emptyDraft = {
  complainant: { fullName: '', mobile: '' },
  incident: { dateTime: '', platformOrApp: '' },
  suspect: {},
  transactions: [],
};

test('step order advances correctly', () => {
  assert.equal(getNextStep(emptyDraft, 'story'), 'date');
  assert.equal(getNextStep(emptyDraft, 'complainant'), 'evidence');
  assert.equal(getNextStep(emptyDraft, 'evidence'), 'evidence');
});

test('every supported language has story and payment prompts', () => {
  for (const languageCode of SUPPORTED_LANGUAGES) {
    assert.ok(getPromptForStep('story', languageCode).length > 0, `${languageCode} story`);
    assert.ok(getPromptForStep('payment', languageCode).length > 0, `${languageCode} payment`);
  }
});

test('prompt falls back to English', () => {
  const prompt = getPromptForStep('payment', 'zz-IN');
  assert.ok(prompt.length > 0);
  assert.equal(prompt, getPromptForStep('payment', 'en-IN'));
});

test('skip logic advances past completed steps', () => {
  const draft = {
    incident: { dateTime: '18 July 2026', platformOrApp: 'WhatsApp' },
    transactions: [{ amountInr: 2500, mode: 'upi' }],
    suspect: {},
    complainant: {},
  };
  assert.equal(getNextStep(draft, 'story'), 'suspect');
  assert.equal(getNextStep(draft, 'suspect'), 'complainant');
  assert.equal(getNextStep(draft, 'complainant'), 'evidence');
});

test('a fully populated draft advances straight to evidence', () => {
  const draft = {
    incident: { dateTime: '18 July 2026', platformOrApp: 'WhatsApp' },
    transactions: [{ amountInr: 2500, mode: 'upi' }],
    suspect: { name: 'Sanjay Verma' },
    complainant: { fullName: 'Rahul Sharma', mobile: '9876543210' },
  };
  assert.equal(getNextStep(draft, 'story'), 'evidence');
});

test('isStepComplete reflects required fields', () => {
  assert.equal(isStepComplete({ incident: { dateTime: 'now' } }, 'date'), true);
  assert.equal(isStepComplete({ incident: { dateTime: '' } }, 'date'), false);
  assert.equal(
    isStepComplete(
      { transactions: [{ amountInr: 2500 }], incident: { platformOrApp: 'GPay' } },
      'payment'
    ),
    true
  );
  assert.equal(isStepComplete({ transactions: [{ amountInr: 2500 }] }, 'payment'), false);
  assert.equal(
    isStepComplete({ complainant: { fullName: 'Rahul', mobile: '9876543210' } }, 'complainant'),
    true
  );
});

test('STEP_ORDER covers the guided interview', () => {
  assert.deepEqual(STEP_ORDER, ['story', 'date', 'payment', 'suspect', 'complainant']);
});
