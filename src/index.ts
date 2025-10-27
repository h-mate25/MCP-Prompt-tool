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
import { validateOptimizeInput, validateAnalyzeInput, ValidationError } from "./utils/validator.js";
import { Logger } from "./utils/logger.js";

const logger = new Logger("MCPServer");

class PromptOptimizerServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: "prompt-optimizer-mcp-local",
        version: "2.0.0",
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
    logger.info("Available tools: optimize_prompt, analyze_prompt");
  }
}

const server = new PromptOptimizerServer();
server.run().catch((error) => {
  logger.error("Failed to start server", error);
  process.exit(1);
});
