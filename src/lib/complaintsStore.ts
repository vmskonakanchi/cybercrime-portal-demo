import fs from 'node:fs/promises';
import path from 'node:path';
import { getEnv } from './env.js';
import { makeAcknowledgementId, normalizeDraft, type ComplaintDraft, type DraftPatch } from './draft.js';
import { normalizeLang } from './i18n.js';

export type TrackingStatus = 'submitted' | 'under_review' | 'bank_hold_requested' | 'resolved';

export const STATUS_FLOW: TrackingStatus[] = [
  'submitted',
  'under_review',
  'bank_hold_requested',
  'resolved',
];

export interface EvidenceMeta {
  fileName: string;
  mimeType: string;
  caption?: string;
}

export interface TimelineEvent {
  status: TrackingStatus;
  at: string;
  note: string;
}

export interface ComplaintRecord {
  acknowledgementId: string;
  languageCode: string;
  draft: ComplaintDraft;
  evidence: EvidenceMeta[];
  status: TrackingStatus;
  timeline: TimelineEvent[];
  submittedAt: string;
  updatedAt: string;
}

const STATUS_NOTES: Record<TrackingStatus, string> = {
  submitted: 'Complaint logged and acknowledgement issued.',
  under_review: 'AI triage completed and uploaded transaction receipts attached.',
  bank_hold_requested: 'Nodal bank / UPI freeze alert simulated for demo tracking.',
  resolved: 'Mock complaint workflow completed.',
};

function storeFilePath(dataDir?: string): string {
  return path.join(dataDir || getEnv().dataDir, 'complaints.json');
}

async function readAllRaw(dataDir?: string): Promise<ComplaintRecord[]> {
  const filePath = storeFilePath(dataDir);
  try {
    const content = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(content);
    return Array.isArray(parsed) ? (parsed as ComplaintRecord[]) : [];
  } catch (error: any) {
    if (error?.code === 'ENOENT') return [];
    throw error;
  }
}

async function writeAllRaw(records: ComplaintRecord[], dataDir?: string): Promise<void> {
  const dir = dataDir || getEnv().dataDir;
  await fs.mkdir(dir, { recursive: true });
  const filePath = storeFilePath(dir);
  await fs.writeFile(filePath, JSON.stringify(records, null, 2), 'utf8');
}

export async function listComplaints(dataDir?: string): Promise<ComplaintRecord[]> {
  const rows = await readAllRaw(dataDir);
  return rows.sort((a, b) => (a.submittedAt > b.submittedAt ? -1 : 1));
}

export async function getComplaint(
  acknowledgementId: string,
  dataDir?: string
): Promise<ComplaintRecord | null> {
  const target = acknowledgementId.trim().toUpperCase();
  if (!target) return null;
  const rows = await readAllRaw(dataDir);
  return rows.find((item) => item.acknowledgementId.toUpperCase() === target) || null;
}

export async function createComplaint(
  {
    draft,
    languageCode,
    evidence = [],
  }: {
    draft: DraftPatch;
    languageCode?: string;
    evidence?: EvidenceMeta[];
  },
  dataDir?: string
): Promise<ComplaintRecord> {
  const rows = await readAllRaw(dataDir);
  let ackId = makeAcknowledgementId();
  const existingIds = new Set(rows.map((r) => r.acknowledgementId));
  while (existingIds.has(ackId)) {
    ackId = makeAcknowledgementId();
  }

  const now = new Date().toISOString();
  const record: ComplaintRecord = {
    acknowledgementId: ackId,
    languageCode: normalizeLang(languageCode),
    draft: normalizeDraft(draft),
    evidence: Array.isArray(evidence) ? evidence : [],
    status: 'submitted',
    timeline: [
      {
        status: 'submitted',
        at: now,
        note: STATUS_NOTES.submitted,
      },
    ],
    submittedAt: now,
    updatedAt: now,
  };

  rows.unshift(record);
  await writeAllRaw(rows, dataDir);
  return record;
}

export async function advanceComplaintStatus(
  acknowledgementId: string,
  dataDir?: string
): Promise<ComplaintRecord | null> {
  const target = acknowledgementId.trim().toUpperCase();
  const rows = await readAllRaw(dataDir);
  const index = rows.findIndex((item) => item.acknowledgementId.toUpperCase() === target);
  if (index < 0) return null;

  const current = rows[index];
  const currentIdx = STATUS_FLOW.indexOf(current.status);
  if (currentIdx < STATUS_FLOW.length - 1) {
    const nextStatus = STATUS_FLOW[currentIdx + 1];
    const now = new Date().toISOString();
    current.status = nextStatus;
    current.updatedAt = now;
    current.timeline.push({
      status: nextStatus,
      at: now,
      note: STATUS_NOTES[nextStatus],
    });
    rows[index] = current;
    await writeAllRaw(rows, dataDir);
  }

  return current;
}
