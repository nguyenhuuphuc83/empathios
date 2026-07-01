import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getOntology, saveOntology } from "@/lib/ontology";

export const dynamic = "force-dynamic";

export async function GET() {
  const ontology = await getOntology();
  return NextResponse.json({ ontology });
}

export async function PUT(req: Request) {
  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  try {
    const saved = await saveOntology(payload);
    return NextResponse.json({ ontology: saved });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json({ error: "Validation failed", issues: err.issues }, { status: 422 });
    }
    console.error(err);
    return NextResponse.json({ error: "Failed to save ontology" }, { status: 500 });
  }
}
