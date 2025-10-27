import { OptimizePromptInput, AnalyzePromptInput, ImprovePromptInput, ValidatePromptInput } from "../tools/types.js";

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export function validateOptimizeInput(input: any): OptimizePromptInput {
  if (!input.raw_prompt || typeof input.raw_prompt !== "string") {
    throw new ValidationError("raw_prompt is required and must be a string");
  }

  if (input.raw_prompt.trim().length === 0) {
    throw new ValidationError("raw_prompt cannot be empty");
  }

  if (input.raw_prompt.length > 50000) {
    throw new ValidationError("raw_prompt too long (max 50000 characters)");
  }

  const validLevels = ["basic", "advanced", "expert"];
  if (input.optimization_level && !validLevels.includes(input.optimization_level)) {
    throw new ValidationError(`optimization_level must be one of: ${validLevels.join(", ")}`);
  }

  const validModels = ["claude", "gpt", "gemini", "generic"];
  if (input.target_model && !validModels.includes(input.target_model)) {
    throw new ValidationError(`target_model must be one of: ${validModels.join(", ")}`);
  }

  const validLanguages = ["hu", "en"];
  if (input.language && !validLanguages.includes(input.language)) {
    throw new ValidationError(`language must be one of: ${validLanguages.join(", ")}`);
  }

  return {
    raw_prompt: input.raw_prompt,
    optimization_level: input.optimization_level || "advanced",
    target_model: input.target_model || "claude",
    language: input.language || "hu",
    context: input.context
  };
}

export function validateAnalyzeInput(input: any): AnalyzePromptInput {
  if (!input.prompt || typeof input.prompt !== "string") {
    throw new ValidationError("prompt is required and must be a string");
  }

  if (input.prompt.trim().length === 0) {
    throw new ValidationError("prompt cannot be empty");
  }

  if (input.prompt.length > 50000) {
    throw new ValidationError("prompt too long (max 50000 characters)");
  }

  const validLanguages = ["hu", "en"];
  if (input.language && !validLanguages.includes(input.language)) {
    throw new ValidationError(`language must be one of: ${validLanguages.join(", ")}`);
  }

  return {
    prompt: input.prompt,
    language: input.language || "hu",
    include_suggestions: input.include_suggestions !== false
  };
}

export function validateImproveInput(input: any): ImprovePromptInput {
  if (!input.prompt || typeof input.prompt !== "string") {
    throw new ValidationError("prompt is required and must be a string");
  }

  if (input.prompt.trim().length === 0) {
    throw new ValidationError("prompt cannot be empty");
  }

  if (!input.improvement_goals || !Array.isArray(input.improvement_goals)) {
    throw new ValidationError("improvement_goals is required and must be an array");
  }

  if (input.improvement_goals.length === 0) {
    throw new ValidationError("improvement_goals cannot be empty");
  }

  const validLanguages = ["hu", "en"];
  if (input.language && !validLanguages.includes(input.language)) {
    throw new ValidationError(`language must be one of: ${validLanguages.join(", ")}`);
  }

  return {
    prompt: input.prompt,
    improvement_goals: input.improvement_goals,
    constraints: input.constraints,
    language: input.language || "hu"
  };
}

export function validateValidateInput(input: any): ValidatePromptInput {
  if (!input.prompt || typeof input.prompt !== "string") {
    throw new ValidationError("prompt is required and must be a string");
  }

  if (input.prompt.trim().length === 0) {
    throw new ValidationError("prompt cannot be empty");
  }

  const validStrictness = ["lenient", "normal", "strict"];
  if (input.strictness && !validStrictness.includes(input.strictness)) {
    throw new ValidationError(`strictness must be one of: ${validStrictness.join(", ")}`);
  }

  const validLanguages = ["hu", "en"];
  if (input.language && !validLanguages.includes(input.language)) {
    throw new ValidationError(`language must be one of: ${validLanguages.join(", ")}`);
  }

  return {
    prompt: input.prompt,
    requirements: input.requirements,
    strictness: input.strictness || "normal",
    language: input.language || "hu"
  };
}
