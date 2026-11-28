import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_CLARIFICATION_TURNS, processFreeformIntake } from '../src/lib/intake.js';
import { ApiError } from '../src/lib/errors.js';

test('processFreeformIntake returns ready with zero follow-up questions when story is complete', async () => {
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
                draft: {
                  complainant: { fullName: 'రమేష్', mobile: '9876543210' },
                  incident: {
                    dateTime: 'జూలై 18',
                    platformOrApp: 'WhatsApp',
                    narrative: 'వాట్సాప్‌లో మందుల కోసం ₹2,500 UPI ద్వారా పంపి మోసపోయాను.',
                  },
                  transactions: [{ amountInr: 2500, mode: 'UPI' }],
                },
                confirmationSummary: 'మీరు జూలై 18న WhatsApp ద్వారా ₹2,500 నష్టపోయారని అర్థమైంది.',
                needsClarification: false,
                clarificationQuestion: '',
              }),
            },
          },
        ],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )) as typeof fetch;

  try {
    const result = await processFreeformIntake({
      transcript: 'నేను జూలై 18న వాట్సాప్‌లో ₹2500 UPI చేశాను...',
      languageCode: 'te-IN',
      turnCount: 0,
    });
    assert.equal(result.status, 'ready');
    assert.equal(result.clarificationQuestion, null);
    assert.equal(result.languageCode, 'te-IN');
    assert.match(result.confirmationSummary, /₹2,500/);
    assert.equal(result.draft.transactions[0].amountInr, 2500);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = originalKey;
  }
});

test('processFreeformIntake asks 1 clarification question when critical details are missing, and caps turns', async () => {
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
                draft: { incident: { narrative: 'Someone cheated me online.' } },
                confirmationSummary: 'You mentioned being cheated online.',
                needsClarification: true,
                clarificationQuestion: 'How much money did you lose and which app did you use?',
              }),
            },
          },
        ],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )) as typeof fetch;

  try {
    const firstTurn = await processFreeformIntake({
      transcript: 'Someone cheated me online.',
      languageCode: 'en-IN',
      turnCount: 0,
    });
    assert.equal(firstTurn.status, 'clarify');
    assert.ok(firstTurn.clarificationQuestion);

    const cappedTurn = await processFreeformIntake({
      transcript: 'I forgot.',
      languageCode: 'en-IN',
      turnCount: MAX_CLARIFICATION_TURNS,
    });
    assert.equal(cappedTurn.status, 'ready');
    assert.equal(cappedTurn.clarificationQuestion, null);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = originalKey;
  }
});

test('processFreeformIntake forwards fieldHint for targeted field voice updates', async () => {
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.OPENROUTER_API_KEY;
  process.env.OPENROUTER_API_KEY = 'test-key';

  let sentPayload = '';
  globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
    sentPayload = String(init?.body || '');
    return new Response(
      JSON.stringify({
        choices: [
          {
            message: {
              content: JSON.stringify({
                draft: { complainant: { mobile: '9876543210' } },
                confirmationSummary: 'Updated your mobile number.',
                needsClarification: false,
                clarificationQuestion: '',
              }),
            },
          },
        ],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as typeof fetch;

  try {
    const result = await processFreeformIntake({
      transcript: '9876543210',
      draft: { complainant: { fullName: 'Ramesh', mobile: '' } },
      languageCode: 'en-IN',
      turnCount: 1,
      fieldHint: 'complainant.mobile (Mobile number)',
    });
    assert.match(sentPayload, /targetField/);
    assert.match(sentPayload, /complainant\.mobile/);
    assert.equal(result.draft.complainant.fullName, 'Ramesh');
    assert.equal(result.draft.complainant.mobile, '9876543210');
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = originalKey;
  }
});

test('processFreeformIntake auto-detects language when languageCode is auto', async () => {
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
                detectedLanguageCode: 'te-IN',
                draft: { incident: { narrative: 'వాట్సాప్‌లో మోసపోయాను.' } },
                confirmationSummary: 'మీరు వాట్సాప్‌లో మోసపోయారని అర్థమైంది.',
                needsClarification: true,
                clarificationQuestion: 'ఎంత డబ్బు నష్టపోయారు?',
              }),
            },
          },
        ],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )) as typeof fetch;

  try {
    const result = await processFreeformIntake({
      transcript: 'వాట్సాప్‌లో మోసపోయాను',
      languageCode: 'auto',
      turnCount: 0,
    });
    assert.equal(result.languageCode, 'te-IN');
    assert.equal(result.status, 'clarify');
    assert.match(result.clarificationQuestion || '', /ఎంత డబ్బు/);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = originalKey;
  }
});

test('processFreeformIntake throws 503 key_not_set when OPENROUTER_API_KEY is missing', async () => {
  const originalKey = process.env.OPENROUTER_API_KEY;
  delete process.env.OPENROUTER_API_KEY;
  try {
    await assert.rejects(
      () => processFreeformIntake({ transcript: 'Test', languageCode: 'en-IN' }),
      (err: unknown) => err instanceof ApiError && err.status === 503 && err.code === 'openrouter_key_not_set'
    );
  } finally {
    if (originalKey !== undefined) process.env.OPENROUTER_API_KEY = originalKey;
  }
});
