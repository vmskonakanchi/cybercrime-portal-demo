import { analyzeIntake } from './openrouter.js';
import type { ComplaintDraft, DraftPatch } from './draft.js';
import { normalizeLang } from './i18n.js';

export const MAX_CLARIFICATION_TURNS = 5;

export interface IntakeInput {
  transcript: string;
  draft?: DraftPatch | null;
  languageCode?: string;
  turnCount?: number;
  fieldHint?: string;
}

export interface IntakeResult {
  draft: ComplaintDraft;
  confirmationSummary: string;
  status: 'clarify' | 'ready';
  clarificationQuestion: string | null;
  languageCode: string;
}

export async function processFreeformIntake({
  transcript,
  draft,
  languageCode,
  turnCount = 0,
  fieldHint,
}: IntakeInput): Promise<IntakeResult> {
  const isAuto = !languageCode || languageCode === 'auto' || languageCode === 'unknown';
  const inputLang = isAuto ? 'auto' : normalizeLang(languageCode);
  const analysis = await analyzeIntake({
    transcript,
    draft,
    languageCode: inputLang,
    turnCount,
    maxClarificationTurns: MAX_CLARIFICATION_TURNS,
    fieldHint,
  });

  return {
    draft: analysis.draft,
    confirmationSummary: analysis.confirmationSummary,
    status: analysis.needsClarification ? 'clarify' : 'ready',
    clarificationQuestion: analysis.needsClarification ? analysis.clarificationQuestion : null,
    languageCode: analysis.languageCode,
  };
}
