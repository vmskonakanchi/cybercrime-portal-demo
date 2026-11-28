import test from 'node:test';
import assert from 'node:assert/strict';
import { translateDraftToEnglish } from '../src/lib/openrouter.js';

test('translateDraftToEnglish returns a normalized English draft', async () => {
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.OPENROUTER_API_KEY;
  process.env.OPENROUTER_API_KEY = 'test-key';

  globalThis.fetch = (async () =>
    new Response(
      JSON.stringify({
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
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )) as typeof fetch;

  try {
    const result = await translateDraftToEnglish({
      incident: { narrative: 'వాట్సాప్‌లో 2500 రూపాయలు మోసపోయాను' },
    });
    assert.equal(result.draft.incident.narrative, 'I paid 2500 rupees for dog vaccines on WhatsApp.');
    assert.equal(result.draft.complainant.fullName, 'Rahul Sharma');
    assert.equal(result.draft.transactions[0].amountInr, 2500);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = originalKey;
  }
});
