import { ApiError } from './errors.js';
import { getEnv } from './env.js';
import { mergeDraft, normalizeDraft, type DraftPatch } from './draft.js';
import { mapExtractResultToPatch } from './evidence.js';
import { getLanguageName, normalizeLang } from './i18n.js';

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

type MessageContent =
  | string
  | Array<
      | { type: 'text'; text: string }
      | { type: 'image_url'; image_url: { url: string } }
      | { type: 'file'; file: { filename: string; file_data: string } }
    >;

function parseJsonResponse<T>(content: string, errorCode: string): T {
  const cleaned = content
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw new ApiError(502, errorCode, 'AI service returned invalid JSON.');
  }
}

async function callOpenRouterJson<T>(
  messages: Array<{ role: 'system' | 'user'; content: MessageContent }>,
  {
    model,
    errorCode,
    errorMessage,
  }: { model?: string; errorCode: string; errorMessage: string }
): Promise<T> {
  const env = getEnv();
  if (!env.openrouterApiKey) {
    throw new ApiError(503, 'openrouter_key_not_set', 'OPENROUTER_API_KEY is not set.');
  }

  const response = await fetch(OPENROUTER_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.openrouterApiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'http://localhost:3000',
      'X-Title': 'Voice Cyber Complaints',
    },
    body: JSON.stringify({
      model: model || env.openrouterModel,
      temperature: 0,
      response_format: { type: 'json_object' },
      messages,
    }),
  });

  if (!response.ok) {
    throw new ApiError(502, errorCode, errorMessage);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new ApiError(502, `${errorCode}_empty`, 'AI service returned no content.');
  }

  return parseJsonResponse<T>(content, `${errorCode}_invalid_json`);
}

const INTAKE_SYSTEM = `You help a cybercrime victim file a financial fraud complaint by listening to their story in their own language.
The user speaks freely — there is NO fixed questionnaire.
Extract all structured fields from what the user said and merge with currentDraft without inventing facts.

Return ONLY valid JSON with this exact shape:
{
  "detectedLanguageCode": "en-IN|hi-IN|te-IN|ta-IN|kn-IN|ml-IN|mr-IN|bn-IN|gu-IN|pa-IN|od-IN",
  "draft": {
    "complainant": {"fullName": "", "mobile": ""},
    "incident": {"category": "online_financial_fraud", "subcategory": "upi|bank|wallet|merchant|vishing|other", "dateTime": "", "platformOrApp": "", "narrative": ""},
    "suspect": {"name": "", "phone": "", "upiId": "", "bankAccount": "", "websiteOrProfile": ""},
    "transactions": [{"dateTime": "", "amountInr": 0, "mode": "", "transactionId": "", "fromAccountLast4": "", "toAccountOrUpi": ""}]
  },
  "confirmationSummary": "",
  "needsClarification": false,
  "clarificationQuestion": ""
}

Rules:
1. If chosenLanguage is "auto", detect the language of userMessage and set "detectedLanguageCode" to the matching BCP-47 code (en-IN, hi-IN, te-IN, ta-IN, kn-IN, ml-IN, mr-IN, bn-IN, gu-IN, pa-IN, or od-IN); otherwise use the provided languageCode.
2. Keep natural-language text (such as incident.narrative) in the user's language so they can read and confirm it. Keep identifiers (names, phone numbers, UPI IDs, bank accounts, transaction IDs, amounts, platform/app names) exact.
3. Write "confirmationSummary" in the user's language (1-2 clear sentences confirming what you understood so they can verify).
4. To file a complete complaint, we need ALL of these details:
   (a) What happened (incident.narrative)
   (b) When it happened (incident.dateTime)
   (c) How much money was lost, payment mode (UPI/bank/wallet/card), and which app/platform was used (transactions[0].amountInr, transactions[0].mode, incident.platformOrApp)
   (d) Suspect details if known (suspect.name, phone, upiId, bankAccount, or websiteOrProfile — skip asking if user already said they don't know)
   (e) Complainant's full name and mobile number (complainant.fullName, complainant.mobile)
   Set "needsClarification": true whenever any of (a)–(e) are still missing AND turnCount < maxClarificationTurns AND targetField is NOT set. Only set "needsClarification": false when all required details are gathered, or turnCount >= maxClarificationTurns, or targetField is set.
5. If "needsClarification" is true, write ONE short, conversational "clarificationQuestion" in the user's language asking for the next 1-2 missing details naturally. Never repeat questions already answered.
6. If "targetField" is provided, apply the user's spoken/typed value specifically to update or fill that field (and any clearly related field) while keeping all other existing draft values intact.`;

interface IntakeLlmResponse {
  detectedLanguageCode?: string;
  draft?: DraftPatch;
  confirmationSummary?: string;
  needsClarification?: boolean;
  clarificationQuestion?: string;
}

export async function analyzeIntake({
  transcript,
  draft,
  languageCode,
  turnCount = 0,
  maxClarificationTurns = 2,
  fieldHint,
}: {
  transcript: string;
  draft?: DraftPatch | null;
  languageCode?: string;
  turnCount?: number;
  maxClarificationTurns?: number;
  fieldHint?: string;
}) {
  const isAuto = !languageCode || languageCode === 'auto' || languageCode === 'unknown';
  const normLang = isAuto ? 'auto' : normalizeLang(languageCode);
  const languageName = isAuto ? 'auto' : getLanguageName(normLang);
  const baseDraft = normalizeDraft(draft);

  const payload = {
    chosenLanguage: languageName,
    languageCode: normLang,
    turnCount,
    maxClarificationTurns,
    ...(fieldHint ? { targetField: fieldHint } : {}),
    userMessage: transcript,
    currentDraft: baseDraft,
  };

  const result = await callOpenRouterJson<IntakeLlmResponse>(
    [
      { role: 'system', content: INTAKE_SYSTEM },
      { role: 'user', content: JSON.stringify(payload) },
    ],
    {
      errorCode: 'openrouter_intake_failed',
      errorMessage: 'Complaint understanding service failed.',
    }
  );

  const mergedDraft = mergeDraft(baseDraft, result.draft || {});
  const allowClarify = turnCount < maxClarificationTurns;
  const needsClarification = Boolean(allowClarify && result.needsClarification && result.clarificationQuestion);
  const resolvedLang = isAuto
    ? normalizeLang(result.detectedLanguageCode || 'en-IN')
    : normLang;

  return {
    draft: mergedDraft,
    languageCode: resolvedLang,
    confirmationSummary: (result.confirmationSummary || '').trim(),
    needsClarification,
    clarificationQuestion: needsClarification ? String(result.clarificationQuestion).trim() : '',
  };
}

export async function makeCaption({
  transcript,
  languageCode,
}: {
  transcript: string;
  languageCode?: string;
}) {
  return callOpenRouterJson<{ caption: string }>(
    [
      {
        role: 'system',
        content: 'Write one short English caption describing an evidence item. Return JSON only: {"caption":"..."}',
      },
      {
        role: 'user',
        content: `Original language: ${languageCode || 'en-IN'}\nVoice description: ${transcript}`,
      },
    ],
    {
      errorCode: 'openrouter_caption_failed',
      errorMessage: 'Caption service failed.',
    }
  );
}

const TRANSLATE_SYSTEM = `Return the same ComplaintDraft JSON, but translate every free-text field to English.
Keep identifiers exactly as provided: names, phone numbers, UPI IDs, bank account numbers, transaction/reference IDs, account last-4 digits, amounts, dates, and platform/app names.
Translate only natural-language text (especially incident.narrative) to English.
Use plain ASCII characters only (no accented or non-ASCII characters).
Return ONLY valid JSON matching the ComplaintDraft schema. Do not add commentary.`;

export async function translateDraftToEnglish(draft: DraftPatch) {
  const translated = await callOpenRouterJson<DraftPatch>(
    [
      { role: 'system', content: TRANSLATE_SYSTEM },
      { role: 'user', content: JSON.stringify(draft) },
    ],
    {
      errorCode: 'openrouter_translate_failed',
      errorMessage: 'English conversion failed.',
    }
  );

  return { draft: normalizeDraft(translated) };
}

const RECEIPT_EXTRACT_SYSTEM = `Extract payment receipt details from the uploaded image or PDF.
Return ONLY valid JSON with these optional fields (omit or leave empty if not visible; never invent data):
{
  "amount": 0,
  "mode": "UPI|bank transfer|wallet|card|other",
  "transactionId": "",
  "fromAccountLast4": "",
  "toAccountOrUpi": "",
  "platformOrApp": "",
  "dateTime": ""
}`;

export async function extractReceiptWithVision(
  file: Blob & { name?: string },
  { languageCode = 'en-IN' }: { languageCode?: string } = {}
) {
  const env = getEnv();
  const buffer = Buffer.from(await file.arrayBuffer());
  const mimeType = file.type || 'image/jpeg';
  const dataUrl = `data:${mimeType};base64,${buffer.toString('base64')}`;

  const attachmentPart =
    mimeType === 'application/pdf'
      ? {
          type: 'file' as const,
          file: {
            filename: file.name || 'receipt.pdf',
            file_data: dataUrl,
          },
        }
      : {
          type: 'image_url' as const,
          image_url: { url: dataUrl },
        };

  const extracted = await callOpenRouterJson<Record<string, unknown>>(
    [
      { role: 'system', content: RECEIPT_EXTRACT_SYSTEM },
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `Extract transaction fields from this payment receipt (user language hint: ${languageCode}).`,
          },
          attachmentPart,
        ],
      },
    ],
    {
      model: env.openrouterVisionModel,
      errorCode: 'openrouter_receipt_failed',
      errorMessage: 'Receipt reading service failed.',
    }
  );

  return { patch: mapExtractResultToPatch(extracted) };
}
