import test from 'node:test';
import assert from 'node:assert/strict';
import { translateDraftToEnglish } from '../src/lib/openai.js';

test('translateDraftToEnglish returns a normalized English draft', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({
      choices: [
        {
          message: {
            content: JSON.stringify({
              complainant: { fullName: 'Rahul Sharma', mobile: '9876543210' },
              incident: { narrative: 'I paid 2500 rupees for dog vaccines on WhatsApp.' },
              transactions: [{ amountInr: 2500, mode: 'upi' }],
            }),
          },
        },
      ],
    }),
  });

  try {
    const result = await translateDraftToEnglish(
      { OPENAI_API_KEY: 'test-key' },
      { incident: { narrative: 'कुछ हुआ' } }
    );
    assert.equal(result.draft.incident.narrative, 'I paid 2500 rupees for dog vaccines on WhatsApp.');
    assert.equal(result.draft.complainant.fullName, 'Rahul Sharma');
    assert.equal(result.draft.transactions[0].amountInr, 2500);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
