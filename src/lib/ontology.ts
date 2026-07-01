import { z } from "zod";
import { readOntologyRaw, writeOntologyRaw } from "./store";

/**
 * The Ontology is Credence's single source of truth: grounded, structured facts
 * about the company that every deliverable is generated FROM. Nothing in a
 * deliverable should assert a fact that isn't traceable to here.
 */

export const PricePointSchema = z.object({
  name: z.string(),
  price: z.string(), // kept as string to allow "$2,500", "Custom", "from €99"
  unit: z.string().optional(), // e.g. "per seat / month"
  notes: z.string().optional(),
});

export const OfferingSchema = z.object({
  name: z.string(),
  category: z.string().optional(), // Product | Service | Bundle...
  description: z.string(),
  pricingModel: z.string().optional(), // Subscription | One-off | Usage-based...
  pricePoints: z.array(PricePointSchema).default([]),
  features: z.array(z.string()).default([]),
  valueProps: z.array(z.string()).default([]),
});

export const ValuePropositionSchema = z.object({
  headline: z.string(),
  description: z.string(),
  proofPoints: z.array(z.string()).default([]),
});

export const IcpSchema = z.object({
  name: z.string(),
  description: z.string(),
  firmographics: z.string().optional(), // size, industry, geography...
  painPoints: z.array(z.string()).default([]),
  desiredGains: z.array(z.string()).default([]),
});

export const PersonaSchema = z.object({
  name: z.string(),
  role: z.string(),
  goals: z.array(z.string()).default([]),
  challenges: z.array(z.string()).default([]),
  objections: z.array(z.string()).default([]),
});

export const MarketSchema = z.object({
  name: z.string(),
  description: z.string(),
  trends: z.array(z.string()).default([]),
});

export const CustomerProofSchema = z.object({
  name: z.string(),
  industry: z.string().optional(),
  outcome: z.string(), // the measurable result
  quote: z.string().optional(),
});

export const BrandSchema = z.object({
  voice: z.string(), // e.g. "Confident, warm, plain-spoken"
  tone: z.string(), // e.g. "Professional but human; never hype-y"
  colors: z.object({
    primary: z.string().default("#4f46e5"),
    secondary: z.string().default("#0f172a"),
    accent: z.string().default("#f59e0b"),
  }),
  dos: z.array(z.string()).default([]),
  donts: z.array(z.string()).default([]),
});

export const GuardrailsSchema = z.object({
  approvedClaims: z.array(z.string()).default([]),
  compliance: z.array(z.string()).default([]),
  prohibited: z.array(z.string()).default([]),
});

export const CompanySchema = z.object({
  name: z.string(),
  tagline: z.string().optional(),
  mission: z.string().optional(),
  description: z.string(),
  website: z.string().optional(),
  industry: z.string().optional(),
});

export const OntologySchema = z.object({
  company: CompanySchema,
  offerings: z.array(OfferingSchema).default([]),
  valuePropositions: z.array(ValuePropositionSchema).default([]),
  icps: z.array(IcpSchema).default([]),
  personas: z.array(PersonaSchema).default([]),
  markets: z.array(MarketSchema).default([]),
  customerProof: z.array(CustomerProofSchema).default([]),
  brand: BrandSchema,
  guardrails: GuardrailsSchema,
});

export type Ontology = z.infer<typeof OntologySchema>;

/** Read the ontology, or null if it hasn't been seeded yet. */
export async function getOntology(): Promise<Ontology | null> {
  const raw = await readOntologyRaw();
  if (!raw) return null;
  const parsed = OntologySchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

/** Validate + persist the ontology. Throws a ZodError on invalid input. */
export async function saveOntology(input: unknown): Promise<Ontology> {
  const data = OntologySchema.parse(input);
  await writeOntologyRaw(data);
  return data;
}
