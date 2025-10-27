// Közös típusok minden toolhoz
export type OptimizationLevel = "basic" | "advanced" | "expert";
export type TargetModel = "claude" | "gpt" | "gemini" | "generic";
export type Language = "hu" | "en";

export interface OptimizePromptInput {
  raw_prompt: string;
  optimization_level?: OptimizationLevel;
  target_model?: TargetModel;
  language?: Language;
  context?: string;
}

export interface AnalyzePromptInput {
  prompt: string;
  language?: Language;
  include_suggestions?: boolean;
}

export interface PromptScore {
  clarity: number;
  context: number;
  structure: number;
  specificity: number;
  effectiveness: number;
  overall: number;
  grade: "A" | "B" | "C" | "D" | "F";
}

export interface AnalysisResult {
  scores: PromptScore;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  summary: string;
}

export interface OptimizationResult {
  original_prompt: string;
  optimized_prompt: string;
  changes_made: string[];
  improvement_rationale: string[];
  suggestions_for_further_improvement: string[];
  estimated_quality_improvement: number; // percentage
}
