#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";

import { optimizePrompt } from "./tools/optimize-prompt.js";
import { analyzePrompt } from "./tools/analyze-prompt.js";
import { improvePrompt } from "./tools/improve-prompt.js";
import { validatePrompt } from "./tools/validate-prompt.js";
import {
  validateOptimizeInput,
  validateAnalyzeInput,
  validateImproveInput,
  validateValidateInput,
  ValidationError
} from "./utils/validator.js";
import { Logger } from "./utils/logger.js";

const logger = new Logger("MCPServer");

class PromptOptimizerServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: "prompt-optimizer-mcp-local",
        version: "2.1.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupToolHandlers();
    this.setupErrorHandling();

    logger.info("Prompt Optimizer MCP Server initialized");
  }

  private setupErrorHandling(): void {
    this.server.onerror = (error) => {
      logger.error("MCP Server error", error);
    };

    process.on("SIGINT", async () => {
      logger.info("Shutting down server");
      await this.server.close();
      process.exit(0);
    });
  }

  private setupToolHandlers(): void {
    // List tools handler
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      logger.info("Listing available tools");

      return {
        tools: [
          {
            name: "optimize_prompt",
            description: "Optimalizál egy nyers promptot professzionális AI promptá. Javítja a struktúrát, hozzáad kontextust, példákat és egyértelművé teszi a feladatot.",
            inputSchema: {
              type: "object",
              properties: {
                raw_prompt: {
                  type: "string",
                  description: "A nyers prompt amit optimalizálni szeretnél",
                },
                optimization_level: {
                  type: "string",
                  enum: ["basic", "advanced", "expert"],
                  description: "Optimalizálás szintje: basic (gyors), advanced (részletes), expert (maximális)",
                  default: "advanced",
                },
                target_model: {
                  type: "string",
                  enum: ["claude", "gpt", "gemini", "generic"],
                  description: "Melyik AI modellhez optimalizálod (alapértelmezett: claude)",
                  default: "claude",
                },
                language: {
                  type: "string",
                  enum: ["hu", "en"],
                  description: "A prompt nyelve (alapértelmezett: hu)",
                  default: "hu",
                },
                context: {
                  type: "string",
                  description: "Opcionális extra kontextus az optimalizáláshoz",
                },
              },
              required: ["raw_prompt"],
            },
          },
          {
            name: "analyze_prompt",
            description: "Elemez egy meglévő promptot és részletes visszajelzést ad. Pontszámokat ad 1-10 skálán 5 dimenzióban, erősségeket, gyengeségeket és konkrét javítási javaslatokat.",
            inputSchema: {
              type: "object",
              properties: {
                prompt: {
                  type: "string",
                  description: "Az elemzendő prompt",
                },
                language: {
                  type: "string",
                  enum: ["hu", "en"],
                  description: "Az elemzés nyelve (alapértelmezett: hu)",
                  default: "hu",
                },
                include_suggestions: {
                  type: "boolean",
                  description: "Adjon-e konkrét javítási javaslatokat (alapértelmezett: true)",
                  default: true,
                },
              },
              required: ["prompt"],
            },
          },
          {
            name: "improve_prompt",
            description: "Fejleszt tovább egy már létező promptot konkrét célok szerint. Finomhangolást végez például példák hozzáadásával, specifikusabbá tételével, struktúra javításával.",
            inputSchema: {
              type: "object",
              properties: {
                prompt: {
                  type: "string",
                  description: "A fejlesztendő prompt",
                },
                improvement_goals: {
                  type: "array",
                  items: {
                    type: "string"
                  },
                  description: "Fejlesztési célok lista (pl: 'add_examples', 'increase_specificity', 'add_constraints', 'improve_structure', 'add_output_format', 'add_chain_of_thought', 'simplify', 'make_more_detailed')",
                },
                constraints: {
                  type: "object",
                  properties: {
                    max_length: {
                      type: "number",
                      description: "Maximális karakterszám"
                    },
                    preserve_sections: {
                      type: "array",
                      items: {
                        type: "string"
                      },
                      description: "Megtartandó prompt részek"
                    },
                    tone: {
                      type: "string",
                      description: "Kívánt tónus (pl: formális, barátságos, technikai)"
                    },
                    style: {
                      type: "string",
                      description: "Kívánt stílus"
                    }
                  },
                  description: "Opcionális korlátozások"
                },
                language: {
                  type: "string",
                  enum: ["hu", "en"],
                  description: "Nyelv (alapértelmezett: hu)",
                  default: "hu"
                }
              },
              required: ["prompt", "improvement_goals"]
            }
          },
          {
            name: "validate_prompt",
            description: "Ellenőrzi hogy egy prompt megfelel-e bizonyos minőségi kritériumoknak. Checklist-szerű validációt végez és részletes visszajelzést ad. NEM optimalizál, csak ellenőriz.",
            inputSchema: {
              type: "object",
              properties: {
                prompt: {
                  type: "string",
                  description: "Az ellenőrizendő prompt"
                },
                requirements: {
                  type: "object",
                  properties: {
                    must_have_role: {
                      type: "boolean",
                      description: "Kötelező-e a szerepkör definíció?"
                    },
                    must_have_examples: {
                      type: "boolean",
                      description: "Kötelező-e példákat tartalmaznia?"
                    },
                    must_have_output_format: {
                      type: "boolean",
                      description: "Kötelező-e output formátum specifikálása?"
                    },
                    must_have_constraints: {
                      type: "boolean",
                      description: "Kötelező-e constrainteket tartalmaznia?"
                    },
                    min_clarity_score: {
                      type: "number",
                      minimum: 1,
                      maximum: 10,
                      description: "Minimum világossági pontszám (1-10)"
                    },
                    min_length: {
                      type: "number",
                      description: "Minimum karakterszám"
                    },
                    max_length: {
                      type: "number",
                      description: "Maximum karakterszám"
                    },
                    target_model_compatibility: {
                      type: "string",
                      enum: ["claude", "gpt", "gemini", "generic"],
                      description: "Célmodell kompatibilitás ellenőrzése"
                    },
                    forbidden_phrases: {
                      type: "array",
                      items: {
                        type: "string"
                      },
                      description: "Tiltott kifejezések listája"
                    }
                  },
                  description: "Opcionális validációs követelmények"
                },
                strictness: {
                  type: "string",
                  enum: ["lenient", "normal", "strict"],
                  description: "Validáció szigorúsága (alapértelmezett: normal)",
                  default: "normal"
                },
                language: {
                  type: "string",
                  enum: ["hu", "en"],
                  description: "Nyelv (alapértelmezett: hu)",
                  default: "hu"
                }
              },
              required: ["prompt"]
            }
          },
        ] satisfies Tool[],
      };
    });

    // Call tool handler
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      logger.info(`Tool called: ${name}`);

      try {
        switch (name) {
          case "optimize_prompt": {
            const validatedInput = validateOptimizeInput(args);
            const result = await optimizePrompt(validatedInput);

            return {
              content: [
                {
                  type: "text",
                  text: result,
                },
              ],
            };
          }

          case "analyze_prompt": {
            const validatedInput = validateAnalyzeInput(args);
            const result = await analyzePrompt(validatedInput);

            return {
              content: [
                {
                  type: "text",
                  text: result,
                },
              ],
            };
          }

          case "improve_prompt": {
            const validatedInput = validateImproveInput(args);
            const result = await improvePrompt(validatedInput);

            return {
              content: [
                {
                  type: "text",
                  text: result,
                },
              ],
            };
          }

          case "validate_prompt": {
            const validatedInput = validateValidateInput(args);
            const result = await validatePrompt(validatedInput);

            return {
              content: [
                {
                  type: "text",
                  text: result,
                },
              ],
            };
          }

          default:
            throw new Error(`Unknown tool: ${name}`);
        }
      } catch (error) {
        logger.error(`Tool execution failed: ${name}`, error);

        const errorMessage = error instanceof ValidationError
          ? error.message
          : error instanceof Error
          ? error.message
          : String(error);

        return {
          content: [
            {
              type: "text",
              text: `❌ Hiba történt: ${errorMessage}`,
            },
          ],
          isError: true,
        };
      }
    });
  }

  async run(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    logger.info("Prompt Optimizer MCP Server running on stdio");
    logger.info("Available tools: optimize_prompt, analyze_prompt, improve_prompt, validate_prompt");
  }
}

const server = new PromptOptimizerServer();
server.run().catch((error) => {
  logger.error("Failed to start server", error);
  process.exit(1);
});
