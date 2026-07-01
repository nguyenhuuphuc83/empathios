import type AnthropicTypes from "@anthropic-ai/sdk";
import type { Ontology } from "../ontology";
import type { DeliverableDef } from "./registry";
import { GeneratedContent, GeneratedContentSchema } from "./content";
import { buildSystemPrompt, buildUserPrompt } from "./prompt";
import { mockGenerate } from "./mock";

export interface GenerateResult {
  content: GeneratedContent;
  engine: "claude" | "mock";
}

const MODEL = process.env.CREDENCE_MODEL || "claude-opus-4-8";

// JSON Schema mirror of GeneratedContentSchema. We use a forced tool call for
// structured output — the most version-robust way to get schema-shaped JSON
// back across SDK releases. The result is still validated with Zod below.
const TABLE_SCHEMA = {
  type: "object",
  properties: {
    caption: { type: "string" },
    columns: { type: "array", items: { type: "string" } },
    rows: { type: "array", items: { type: "array", items: { type: "string" } } },
  },
  required: ["columns", "rows"],
} as const;

const SECTION_SCHEMA = {
  type: "object",
  properties: {
    heading: { type: "string" },
    body: { type: "string", description: "Prose; separate paragraphs with a blank line." },
    bullets: { type: "array", items: { type: "string" } },
    table: TABLE_SCHEMA,
  },
  required: ["heading"],
} as const;

const CONTENT_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    subtitle: { type: "string" },
    summary: { type: "string", description: "Executive summary / hook." },
    sections: { type: "array", items: SECTION_SCHEMA },
    callToAction: { type: "string" },
  },
  required: ["title", "sections"],
} as const;

/**
 * Generate a deliverable's content from the ontology + user answers.
 *
 * If ANTHROPIC_API_KEY is set, uses Claude with a forced structured tool call.
 * Otherwise (or if the API call fails) falls back to a deterministic local
 * generator so the prototype is always explorable end-to-end.
 */
export async function generateDeliverable(
  def: DeliverableDef,
  ontology: Ontology,
  answers: Record<string, string>,
): Promise<GenerateResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return { content: mockGenerate(def, ontology, answers), engine: "mock" };
  }

  try {
    const Anthropic = (await import("@anthropic-ai/sdk")).default;
    const client = new Anthropic({ apiKey });

    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 8000,
      system: buildSystemPrompt(ontology),
      tools: [
        {
          name: "emit_deliverable",
          description: "Return the finished deliverable as structured content.",
          input_schema: CONTENT_SCHEMA as unknown as AnthropicTypes.Tool.InputSchema,
        },
      ],
      tool_choice: { type: "tool", name: "emit_deliverable" },
      messages: [{ role: "user", content: buildUserPrompt(def, answers) }],
    });

    const toolUse = response.content.find((b) => b.type === "tool_use");
    if (!toolUse || toolUse.type !== "tool_use") {
      throw new Error("Model did not return a tool call");
    }

    const parsed = GeneratedContentSchema.safeParse(toolUse.input);
    if (!parsed.success) throw new Error("Structured output failed validation");

    return { content: parsed.data, engine: "claude" };
  } catch (err) {
    console.error("[credence] Claude generation failed, using mock:", err);
    return { content: mockGenerate(def, ontology, answers), engine: "mock" };
  }
}
