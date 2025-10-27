export const OPTIMIZATION_LEVELS = {
  basic: {
    focus: "quick",
    detail_level: "minimal",
    max_iterations: 1
  },
  advanced: {
    focus: "detailed",
    detail_level: "comprehensive",
    max_iterations: 2
  },
  expert: {
    focus: "maximum",
    detail_level: "exhaustive",
    max_iterations: 3
  }
} as const;

export const TARGET_MODELS = {
  claude: {
    supports_xml: true,
    context_window: "large",
    best_practices: ["clear structure", "xml tags", "thinking blocks"]
  },
  gpt: {
    supports_xml: false,
    context_window: "large",
    best_practices: ["system message", "json output", "step-by-step"]
  },
  gemini: {
    supports_xml: false,
    context_window: "xlarge",
    best_practices: ["multimodal", "long context", "structured output"]
  },
  generic: {
    supports_xml: false,
    context_window: "medium",
    best_practices: ["clear instructions", "examples", "format specification"]
  }
} as const;

export const SCORING_WEIGHTS = {
  clarity: 0.25,
  context: 0.20,
  structure: 0.20,
  specificity: 0.20,
  effectiveness: 0.15
} as const;
