import Link from "next/link";
import { getOntology } from "@/lib/ontology";
import { DELIVERABLES } from "@/lib/deliverables/registry";
import { listDeliverables } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const ontology = await getOntology();
  const recent = (await listDeliverables()).slice(0, 5);

  const sales = DELIVERABLES.filter((d) => d.category === "Sales");
  const marketing = DELIVERABLES.filter((d) => d.category === "Marketing");

  return (
    <div className="space-y-10">
      <section>
        <h1 className="text-2xl font-semibold">Go-to-market, from one source of truth</h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          Credence keeps a single grounded <Link href="/ontology" className="text-brand underline">ontology</Link> of your
          company, then generates on-brand sales & marketing deliverables from it. Pick a deliverable, answer a few
          questions, and get a draft grounded strictly in your facts.
        </p>
      </section>

      {!ontology ? (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          No ontology found. Run <code className="rounded bg-amber-100 px-1">npm run setup</code> to seed the sample company,
          or open the <Link href="/ontology" className="underline">Ontology editor</Link>.
        </div>
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs uppercase tracking-wide text-slate-400">Source of truth</div>
              <div className="mt-1 text-lg font-semibold">{ontology.company.name}</div>
              <div className="text-sm text-slate-600">{ontology.company.tagline}</div>
            </div>
            <Link href="/ontology" className="text-sm text-brand hover:underline">Edit ontology →</Link>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-500">
            <Chip>{ontology.offerings.length} offerings</Chip>
            <Chip>{ontology.personas.length} personas</Chip>
            <Chip>{ontology.icps.length} ICPs</Chip>
            <Chip>{ontology.customerProof.length} proof points</Chip>
            <Chip>{ontology.valuePropositions.length} value props</Chip>
          </div>
        </div>
      )}

      <DeliverableGroup title="Sales" items={sales} />
      <DeliverableGroup title="Marketing" items={marketing} />

      {recent.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Recent deliverables</h2>
          <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
            {recent.map((d) => (
              <li key={d.id}>
                <Link href={`/deliverables/${d.id}`} className="flex items-center justify-between px-4 py-3 hover:bg-slate-50">
                  <span className="font-medium">{d.title}</span>
                  <span className="text-xs text-slate-400">
                    {d.type} · {d.engine} · {new Date(d.createdAt).toLocaleDateString()}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full bg-slate-100 px-2.5 py-1">{children}</span>;
}

function DeliverableGroup({ title, items }: { title: string; items: typeof DELIVERABLES }) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((d) => (
          <Link
            key={d.key}
            href={`/deliverables/new/${d.key}`}
            className="group rounded-lg border border-slate-200 bg-white p-4 transition hover:border-brand hover:shadow-sm"
          >
            <div className="font-medium group-hover:text-brand">{d.label}</div>
            <p className="mt-1 text-sm text-slate-600">{d.blurb}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
