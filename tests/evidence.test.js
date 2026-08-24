import test from 'node:test';
import assert from 'node:assert/strict';
import { EVIDENCE_EXTRACT_SCHEMA, mapExtractResultToPatch } from '../src/lib/evidence.js';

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
    assert.ok(props[key], `${key} should be in the schema`);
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
  assert.equal(patch.incident.platformOrApp, 'WhatsApp');
});

test('mapExtractResultToPatch returns empty transactions for empty results', () => {
  const patch = mapExtractResultToPatch({});
  assert.deepEqual(patch.transactions, []);
  assert.equal(patch.incident, undefined);
});
