import test from 'node:test';
import assert from 'node:assert/strict';

import { processAnswer } from '../src/lib/interview.js';

test('processAnswer advances the interview and returns a prompt', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({
      choices: [
        {
          message: {
            content: JSON.stringify({
              complainant: { fullName: 'Rahul Sharma' },
              incident: { narrative: 'Paid 2500 on WhatsApp' },
            }),
          },
        },
      ],
    }),
  });

  try {
    const result = await processAnswer(
      { OPENAI_API_KEY: 'test-key' },
      {
        transcript: 'I paid 2500 on WhatsApp.',
        draft: {},
        step: 'story',
        languageCode: 'en-IN',
      }
    );

    assert.equal(result.nextStep, 'date');
    assert.equal(result.prompt.languageCode, 'en-IN');
    assert.equal(result.draft.complainant.fullName, 'Rahul Sharma');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('processAnswer returns null prompt after the final interview step', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({
      choices: [
        {
          message: {
            content: JSON.stringify({
              complainant: { mobile: '9876543210' },
            }),
          },
        },
      ],
    }),
  });

  try {
    const result = await processAnswer(
      { OPENAI_API_KEY: 'test-key' },
      {
        transcript: 'My number is 9876543210.',
        draft: {},
        step: 'complainant',
        languageCode: 'en-IN',
      }
    );

    assert.equal(result.nextStep, 'evidence');
    assert.equal(result.prompt, null);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
