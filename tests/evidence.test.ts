import test from 'node:test';
import assert from 'node:assert/strict';
import { EVIDENCE_EXTRACT_SCHEMA, mapExtractResultToPatch } from '../src/lib/evidence.js';
import { extractReceiptWithVision } from '../src/lib/openrouter.js';
import { ApiError } from '../src/lib/errors.js';

test('schema includes every transaction field we extract', () => {
  const props = EVIDENCE_EXTRACT_SCHEMA.properties;
  for (const key of [
    'amount',
    'mode',
    'transactionId',
    'fromAccountLast4',
    'toAccountOrUpi',
    'platformOrApp',
    'dateTime',
  ]) {
    assert.ok(key in props, `${key} should be in the schema`);
  }
});

test('mapExtractResultToPatch maps receipt fields into a draft patch', () => {
  const patch = mapExtractResultToPatch({
    amount: '2500',
    mode: 'UPI',
    transactionId: 'UTR123456',
    toAccountOrUpi: 'sanju.vet@okaxis',
    platformOrApp: 'WhatsApp',
    dateTime: '18 July 2026, 11:42 AM',
  });

  assert.equal(patch.transactions.length, 1);
  assert.equal(patch.transactions[0].amountInr, 2500);
  assert.equal(patch.transactions[0].mode, 'UPI');
  assert.equal(patch.transactions[0].toAccountOrUpi, 'sanju.vet@okaxis');
  assert.equal(patch.incident?.platformOrApp, 'WhatsApp');
});

test('mapExtractResultToPatch returns empty transactions for empty results', () => {
  const patch = mapExtractResultToPatch({});
  assert.deepEqual(patch.transactions, []);
  assert.equal(patch.incident, undefined);
});

test('extractReceiptWithVision extracts receipt patch via OpenRouter Vision', async () => {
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
                amount: 2500,
                mode: 'UPI',
                transactionId: 'UTR998877',
                toAccountOrUpi: 'fraud@okaxis',
                platformOrApp: 'PhonePe',
              }),
            },
          },
        ],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )) as typeof fetch;

  try {
    const file = new Blob(['fake-image-bytes'], { type: 'image/png' });
    const { patch } = await extractReceiptWithVision(file, { languageCode: 'te-IN' });
    assert.equal(patch.transactions[0].amountInr, 2500);
    assert.equal(patch.transactions[0].transactionId, 'UTR998877');
    assert.equal(patch.incident?.platformOrApp, 'PhonePe');
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = originalKey;
  }
});

test('extractReceiptWithVision throws 503 when OPENROUTER_API_KEY is missing', async () => {
  const originalKey = process.env.OPENROUTER_API_KEY;
  delete process.env.OPENROUTER_API_KEY;
  try {
    const file = new Blob(['fake-image-bytes'], { type: 'image/png' });
    await assert.rejects(
      () => extractReceiptWithVision(file),
      (err: unknown) => err instanceof ApiError && err.status === 503 && err.code === 'openrouter_key_not_set'
    );
  } finally {
    if (originalKey !== undefined) process.env.OPENROUTER_API_KEY = originalKey;
  }
});
