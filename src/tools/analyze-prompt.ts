import { getAnalyzerSystemPrompt } from "../prompts/analyzer.js";
import { AnalyzePromptInput } from "./types.js";
import { Logger } from "../utils/logger.js";

const logger = new Logger("AnalyzePrompt");

export async function analyzePrompt(input: AnalyzePromptInput): Promise<string> {
  logger.info("Generating analysis prompt", {
    language: input.language,
    include_suggestions: input.include_suggestions
  });

  const systemPrompt = getAnalyzerSystemPrompt(input.language!);

  const fullPrompt = `${systemPrompt}

═══════════════════════════════════════════════════════════════

ELEMZENDŐ PROMPT:

${input.prompt}

═══════════════════════════════════════════════════════════════

Kérlek elemezd részletesen a fenti promptot az instrukciónak megfelelően!

${input.include_suggestions ? "Feltétlenül adj konkrét javítási javaslatokat!" : ""}
`;

  logger.info("Analysis prompt generated successfully");
  return fullPrompt;
}
