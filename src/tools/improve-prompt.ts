import { getImproverSystemPrompt } from "../prompts/improver.js";
import { ImprovePromptInput } from "./types.js";
import { Logger } from "../utils/logger.js";

const logger = new Logger("ImprovePrompt");

/**
 * Generates a meta-prompt for improving an existing prompt with specific goals
 * @param input - The improvement input parameters
 * @returns A meta-prompt string that Claude will execute
 */
export async function improvePrompt(input: ImprovePromptInput): Promise<string> {
  logger.info("Generating improvement prompt", {
    goals: input.improvement_goals,
    language: input.language
  });

  const systemPrompt = getImproverSystemPrompt(input.language!);

  let fullPrompt = `${systemPrompt}

═══════════════════════════════════════════════════════════════

EREDETI PROMPT:

${input.prompt}

═══════════════════════════════════════════════════════════════

FEJLESZTÉSI CÉLOK:

${input.improvement_goals.map((goal, i) => `${i + 1}. ${goal}`).join('\n')}
`;

  if (input.constraints) {
    fullPrompt += `\n═══════════════════════════════════════════════════════════════

KORLÁTOZÁSOK:
`;
    if (input.constraints.max_length) {
      fullPrompt += `- Maximális hossz: ${input.constraints.max_length} karakter\n`;
    }
    if (input.constraints.preserve_sections && input.constraints.preserve_sections.length > 0) {
      fullPrompt += `- Megtartandó részek: ${input.constraints.preserve_sections.join(', ')}\n`;
    }
    if (input.constraints.tone) {
      fullPrompt += `- Kívánt tónus: ${input.constraints.tone}\n`;
    }
    if (input.constraints.style) {
      fullPrompt += `- Kívánt stílus: ${input.constraints.style}\n`;
    }
  }

  fullPrompt += `\n═══════════════════════════════════════════════════════════════

Kérlek fejleszd tovább a promptot a megadott célok és korlátozások szerint!`;

  logger.info("Improvement prompt generated successfully");
  return fullPrompt;
}
