import Link from "next/link";
import { notFound } from "next/navigation";
import { getDeliverable, type Question } from "@/lib/deliverables/registry";
import { getOntology } from "@/lib/ontology";
import { Wizard } from "./Wizard";

export const dynamic = "force-dynamic";

export default async function NewDeliverablePage({ params }: { params: { type: string } }) {
  const def = getDeliverable(params.type);
  if (!def) notFound();

  const ontology = await getOntology();

  // Resolve ontology-backed select options at render time.
  const fields: Question[] = def.questions.map((q) => {
    if (q.type !== "select") return q;
    if (q.id === "targetPersona") {
      return { ...q, options: ontology?.personas.map((p) => `${p.name} (${p.role})`) ?? [] };
    }
    if (q.id === "offering") {
      return { ...q, options: ontology?.offerings.map((o) => o.name) ?? [] };
    }
    return q;
  });

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <Link href="/" className="text-sm text-slate-500 hover:text-ink">← All deliverables</Link>
        <h1 className="mt-2 text-2xl font-semibold">{def.label}</h1>
        <p className="mt-1 text-slate-600">{def.blurb}</p>
      </div>

      {!ontology ? (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          You need an ontology first. <Link href="/ontology" className="underline">Set it up →</Link>
        </div>
      ) : (
        <Wizard type={def.key} fields={fields} />
      )}
    </div>
  );
}
