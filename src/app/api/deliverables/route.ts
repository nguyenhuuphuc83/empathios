import { NextResponse } from "next/server";
import { createDeliverableRecord } from "@/lib/store";
import { getOntology } from "@/lib/ontology";
import { getDeliverable } from "@/lib/deliverables/registry";
import { generateDeliverable } from "@/lib/deliverables/generate";

export async function POST(req: Request) {
  let body: { type?: string; answers?: Record<string, string> };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const def = body.type ? getDeliverable(body.type) : undefined;
  if (!def) return NextResponse.json({ error: "Unknown deliverable type" }, { status: 400 });

  const ontology = await getOntology();
  if (!ontology) {
    return NextResponse.json({ error: "No ontology configured. Seed or edit it first." }, { status: 400 });
  }

  const answers = body.answers ?? {};

  // Missing required questions?
  const missing = def.questions.filter((q) => q.required && !answers[q.id]?.trim());
  if (missing.length) {
    return NextResponse.json(
      { error: `Missing required field(s): ${missing.map((m) => m.label).join(", ")}` },
      { status: 422 },
    );
  }

  const title =
    answers.prospectName
      ? `${def.label} — ${answers.prospectName}`
      : answers.topic || answers.campaign
      ? `${def.label} — ${answers.topic || answers.campaign}`
      : `${def.label} for ${ontology.company.name}`;

  try {
    const { content, engine } = await generateDeliverable(def, ontology, answers);
    const record = await createDeliverableRecord({
      type: def.key,
      title,
      status: "ready",
      engine,
      inputs: answers,
      content,
    });
    return NextResponse.json({ id: record.id, engine });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Generation failed" }, { status: 500 });
  }
}
