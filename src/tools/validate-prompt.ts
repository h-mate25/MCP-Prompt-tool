import { getValidatorSystemPrompt } from "../prompts/validator.js";
import { ValidatePromptInput } from "./types.js";
import { Logger } from "../utils/logger.js";

const logger = new Logger("ValidatePrompt");

/**
 * Generates a meta-prompt for validating a prompt against quality criteria
 * @param input - The validation input parameters
 * @returns A meta-prompt string that Claude will execute
 */
export async function validatePrompt(input: ValidatePromptInput): Promise<string> {
  logger.info("Generating validation prompt", {
    strictness: input.strictness,
    language: input.language
  });

  const systemPrompt = getValidatorSystemPrompt(
    input.strictness || "normal",
    input.language!
  );

  let fullPrompt = `${systemPrompt}

═══════════════════════════════════════════════════════════════

ELLENŐRIZENDŐ PROMPT:

${input.prompt}

═══════════════════════════════════════════════════════════════
`;

  if (input.requirements && Object.keys(input.requirements).length > 0) {
    fullPrompt += `\nKÖVETELMÉNYEK:

`;
    const req = input.requirements;

    if (req.must_have_role !== undefined) {
      fullPrompt += `- Kötelező szerepkör: ${req.must_have_role ? 'IGEN' : 'NEM'}\n`;
    }
    if (req.must_have_examples !== undefined) {
      fullPrompt += `- Kötelező példák: ${req.must_have_examples ? 'IGEN' : 'NEM'}\n`;
    }
    if (req.must_have_output_format !== undefined) {
      fullPrompt += `- Kötelező output formátum: ${req.must_have_output_format ? 'IGEN' : 'NEM'}\n`;
    }
    if (req.must_have_constraints !== undefined) {
      fullPrompt += `- Kötelező constraintek: ${req.must_have_constraints ? 'IGEN' : 'NEM'}\n`;
    }
    if (req.min_clarity_score !== undefined) {
      fullPrompt += `- Minimum világosság: ${req.min_clarity_score}/10\n`;
    }
    if (req.min_length !== undefined) {
      fullPrompt += `- Minimum hossz: ${req.min_length} karakter\n`;
    }
    if (req.max_length !== undefined) {
      fullPrompt += `- Maximum hossz: ${req.max_length} karakter\n`;
    }
    if (req.target_model_compatibility) {
      fullPrompt += `- Célmodell kompatibilitás: ${req.target_model_compatibility}\n`;
    }
    if (req.forbidden_phrases && req.forbidden_phrases.length > 0) {
      fullPrompt += `- Tiltott kifejezések: ${req.forbidden_phrases.join(', ')}\n`;
    }

    fullPrompt += `\n═══════════════════════════════════════════════════════════════\n`;
  }

  fullPrompt += `\nSZIGORÚSÁG: ${(input.strictness || 'normal').toUpperCase()}

═══════════════════════════════════════════════════════════════

Kérlek validáld részletesen a promptot a megadott kritériumok és követelmények szerint!`;

  logger.info("Validation prompt generated successfully");
  return fullPrompt;
}
