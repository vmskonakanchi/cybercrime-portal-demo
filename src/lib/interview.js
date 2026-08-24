import { extractFields } from './openai.js';
import { getNextStep, getPromptForStep } from './prompts.js';

export async function processAnswer(env, { transcript, draft, step, languageCode }) {
  const { draft: nextDraft } = await extractFields(env, {
    transcript,
    draft,
    step,
    languageCode,
  });

  const nextStep = getNextStep(nextDraft, step);
  const prompt =
    nextStep === 'evidence'
      ? null
      : { text: getPromptForStep(nextStep, languageCode), languageCode };

  return { draft: nextDraft, nextStep, prompt };
}
