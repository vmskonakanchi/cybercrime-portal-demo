import test from 'node:test';
import assert from 'node:assert/strict';
import { buildComplaintPdfString } from '../static/js/pdf.js';
import { emptyDraft } from '../static/js/draft.js';

test('buildComplaintPdfString produces a PDF with the expected markers', () => {
  const pdf = buildComplaintPdfString(emptyDraft());
  assert.match(pdf, /^%PDF-1\.4/);
  assert.match(pdf, /%%EOF/);
  assert.match(pdf, /CYBERCRIME COMPLAINT DRAFT/);
  assert.doesNotMatch(pdf, /Email:/);
  assert.doesNotMatch(pdf, /State:/);
  assert.doesNotMatch(pdf, /Address:/);
});
