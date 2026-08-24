import { ApiError } from './errors.js';
import { getPromptForStep } from './prompts.js';
import { normalizeDraft } from './draft.js';

const EXTRACTION_SYSTEM = `You extract structured cybercrime complaint fields from a guided voice interview.
The user answers one question at a time in their own language.
Return ONLY valid JSON matching the ComplaintDraft schema. Do not add commentary.
Do not invent information. If a field is not mentioned, keep its current value or leave it empty.
The schema is:
{
  "complainant": {"fullName": "", "mobile": ""},
  "incident": {"category": "online_financial_fraud", "subcategory": "upi|bank|wallet|merchant|vishing|other", "dateTime": "", "platformOrApp": "", "narrative": ""},
  "suspect": {"name": "", "phone": "", "upiId": "", "bankAccount": "", "websiteOrProfile": ""},
  "transactions": [{"dateTime": "", "amountInr": 0, "mode": "", "transactionId": "", "fromAccountLast4": "", "toAccountOrUpi": ""}]
}`;

export async function extractFields(env, { transcript, draft, step, languageCode }) {
  if (!env.OPENAI_API_KEY) {
    throw new ApiError(500, 'openai_key_missing', 'OpenAI API key is not configured.');
  }

  const question = getPromptForStep(step, languageCode);
  const payload = {
    question,
    transcript,
    currentDraft: draft,
    languageCode,
  };

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL || 'gpt-4o-mini',
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: EXTRACTION_SYSTEM },
        { role: 'user', content: `Return the updated draft JSON only.\n\n${JSON.stringify(payload)}` },
      ],
    }),
  });

  if (!response.ok) {
    throw new ApiError(502, 'openai_extract_failed', 'Extraction service failed.');
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new ApiError(502, 'openai_empty', 'Extraction service returned no content.');
  }

  return { draft: normalizeDraft(JSON.parse(content)) };
}

export async function makeCaption(env, { transcript, languageCode }) {
  if (!env.OPENAI_API_KEY) {
    throw new ApiError(500, 'openai_key_missing', 'OpenAI API key is not configured.');
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL || 'gpt-4o-mini',
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: 'Write one short English caption describing an evidence item. Return JSON only: {"caption":"..."}',
        },
        {
          role: 'user',
          content: `Original language: ${languageCode || 'en-IN'}\nVoice description: ${transcript}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new ApiError(502, 'openai_caption_failed', 'Caption service failed.');
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new ApiError(502, 'openai_caption_empty', 'Caption service returned no content.');
  }

  return JSON.parse(content);
}

const TRANSLATE_SYSTEM = `Return the same ComplaintDraft JSON, but translate every free-text field to English.
Keep identifiers exactly as provided: names, phone numbers, UPI IDs, bank account numbers, transaction/reference IDs, account last-4 digits, amounts, dates, and platform/app names.
Translate only natural-language text (especially incident.narrative) to English.
Use plain ASCII characters only (no accented or non-ASCII characters).
Return ONLY valid JSON matching the ComplaintDraft schema. Do not add commentary.`;

export async function translateDraftToEnglish(env, draft) {
  if (!env.OPENAI_API_KEY) {
    throw new ApiError(500, 'openai_key_missing', 'OpenAI API key is not configured.');
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL || 'gpt-4o-mini',
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: TRANSLATE_SYSTEM },
        { role: 'user', content: JSON.stringify(draft) },
      ],
    }),
  });

  if (!response.ok) {
    throw new ApiError(502, 'openai_translate_failed', 'English conversion failed.');
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new ApiError(502, 'openai_translate_empty', 'English conversion returned no content.');
  }

  return { draft: normalizeDraft(JSON.parse(content)) };
}
