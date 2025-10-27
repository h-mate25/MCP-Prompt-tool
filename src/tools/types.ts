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

// Improvement types
export interface ImprovePromptInput {
  prompt: string;
  improvement_goals: string[];
  constraints?: {
    max_length?: number;
    preserve_sections?: string[];
    tone?: string;
    style?: string;
  };
  language?: Language;
}

export interface ImprovementResult {
  improved_prompt: string;
  changes_made: string[];
  improvement_explanation: string;
  remaining_goals: string[];
  estimated_improvement: number;
}

// Validation types
export interface ValidatePromptInput {
  prompt: string;
  requirements?: {
    must_have_role?: boolean;
    must_have_examples?: boolean;
    must_have_output_format?: boolean;
    must_have_constraints?: boolean;
    min_clarity_score?: number;
    min_length?: number;
    max_length?: number;
    target_model_compatibility?: TargetModel;
    forbidden_phrases?: string[];
  };
  strictness?: "lenient" | "normal" | "strict";
  language?: Language;
}

export type ValidationStatus = "pass" | "warning" | "fail";

export interface ValidationCriterion {
  criterion: string;
  status: ValidationStatus;
  message: string;
  suggestion?: string;
}

export interface ValidationResult {
  is_valid: boolean;
  overall_status: ValidationStatus;
  validation_results: ValidationCriterion[];
  summary: string;
  improvement_priority: string[];
}
