import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  advanceComplaintStatus,
  createComplaint,
  getComplaint,
  listComplaints,
} from '../src/lib/complaintsStore.js';

test('complaintsStore creates, queries, lists, and advances complaint status', async () => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'complaints-store-'));
  try {
    const created = await createComplaint(
      {
        draft: {
          complainant: { fullName: 'Sita Devi', mobile: '9988776655' },
          incident: { narrative: 'UPI fraud', platformOrApp: 'PhonePe' } as any,
          transactions: [{ amountInr: 1500, mode: 'UPI' }],
        },
        languageCode: 'te-IN',
        evidence: [{ fileName: 'receipt.png', mimeType: 'image/png', caption: 'UPI receipt' }],
      },
      tmpDir
    );

    assert.match(created.acknowledgementId, /^CMP-[A-Z2-9]{6}$/);
    assert.equal(created.status, 'submitted');
    assert.equal(created.languageCode, 'te-IN');
    assert.equal(created.timeline.length, 1);

    const fetched = await getComplaint(created.acknowledgementId.toLowerCase(), tmpDir);
    assert.equal(fetched?.draft.complainant.fullName, 'Sita Devi');

    const all = await listComplaints(tmpDir);
    assert.equal(all.length, 1);

    const advanced = await advanceComplaintStatus(created.acknowledgementId, tmpDir);
    assert.equal(advanced?.status, 'under_review');
    assert.equal(advanced?.timeline.length, 2);
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});
