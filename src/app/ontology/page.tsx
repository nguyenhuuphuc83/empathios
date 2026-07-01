import { getOntology } from "@/lib/ontology";
import { OntologyEditor } from "./OntologyEditor";

export const dynamic = "force-dynamic";

export default async function OntologyPage() {
  const ontology = await getOntology();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Ontology</h1>
        <p className="mt-1 max-w-2xl text-slate-600">
          The single source of truth. Everything Credence generates is grounded in these facts — company, offerings,
          pricing, ICPs, personas, markets, proof, brand voice, and guardrails. Edit and save; changes apply to the next
          deliverable you create.
        </p>
      </div>

      {ontology && (
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Company" value={ontology.company.name} />
          <Stat label="Offerings" value={String(ontology.offerings.length)} />
          <Stat label="Personas" value={String(ontology.personas.length)} />
          <Stat label="ICPs" value={String(ontology.icps.length)} />
          <Stat label="Value props" value={String(ontology.valuePropositions.length)} />
          <Stat label="Proof points" value={String(ontology.customerProof.length)} />
        </div>
      )}

      <OntologyEditor initial={ontology} />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="text-xs uppercase tracking-wide text-slate-400">{label}</div>
      <div className="mt-0.5 font-semibold">{value}</div>
    </div>
  );
}
