import { getOptimizerSystemPrompt } from "../prompts/optimizer.js";
import { OptimizePromptInput } from "./types.js";
import { Logger } from "../utils/logger.js";

const logger = new Logger("OptimizePrompt");

export async function optimizePrompt(input: OptimizePromptInput): Promise<string> {
  logger.info("Generating optimization prompt", {
    level: input.optimization_level,
    model: input.target_model,
    language: input.language
  });

  const systemPrompt = getOptimizerSystemPrompt(
    input.optimization_level!,
    input.target_model!,
    input.language!
  );

  const fullPrompt = `${systemPrompt}

═══════════════════════════════════════════════════════════════

NYERS PROMPT AMIT OPTIMALIZÁLNI KELL:

${input.raw_prompt}

${input.context ? `\n═══════════════════════════════════════════════════════════════\n\nEXTRA KONTEXTUS:\n\n${input.context}` : ""}

═══════════════════════════════════════════════════════════════

Kérlek optimalizáld a fenti promptot a megadott instrukciókon és beállításokon alapján!

Beállítások:
- Optimalizálási szint: ${input.optimization_level}
- Célmodell: ${input.target_model}
- Nyelv: ${input.language}`;

  logger.info("Optimization prompt generated successfully");
  return fullPrompt;
}
