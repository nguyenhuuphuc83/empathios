import { z } from "zod";

/**
 * GeneratedContent is the uniform, renderer-agnostic shape every deliverable
 * generator produces. A "template" (see src/lib/deliverables/render.tsx) turns
 * this into a specific output format. The prototype ships the "document"
 * template; the plan (docs/03-deliverables.md) describes HTML-email, PPTX and
 * landing-page renderers that consume the same shape.
 */

export const TableSchema = z.object({
  caption: z.string().optional(),
  columns: z.array(z.string()),
  rows: z.array(z.array(z.string())),
});

export const SectionSchema = z.object({
  heading: z.string(),
  body: z.string().optional(), // paragraph prose; blank lines separate paragraphs
  bullets: z.array(z.string()).optional(),
  table: TableSchema.optional(),
});

export const GeneratedContentSchema = z.object({
  title: z.string(),
  subtitle: z.string().optional(),
  summary: z.string().optional(), // executive summary / hook
  sections: z.array(SectionSchema),
  callToAction: z.string().optional(),
});

export type Table = z.infer<typeof TableSchema>;
export type Section = z.infer<typeof SectionSchema>;
export type GeneratedContent = z.infer<typeof GeneratedContentSchema>;
