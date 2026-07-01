import Link from "next/link";
import { listDeliverables } from "@/lib/store";
import { getDeliverable, DELIVERABLES } from "@/lib/deliverables/registry";

export const dynamic = "force-dynamic";

export default async function DeliverablesList() {
  const records = await listDeliverables();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Deliverables</h1>
      </div>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">Create new</h2>
        <div className="flex flex-wrap gap-2">
          {DELIVERABLES.map((d) => (
            <Link
              key={d.key}
              href={`/deliverables/new/${d.key}`}
              className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 hover:border-brand hover:text-brand"
            >
              + {d.label}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">History</h2>
        {records.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
            Nothing yet. Create your first deliverable above.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
            {records.map((d) => (
              <li key={d.id}>
                <Link href={`/deliverables/${d.id}`} className="flex items-center justify-between px-4 py-3 hover:bg-slate-50">
                  <div>
                    <div className="font-medium">{d.title}</div>
                    <div className="text-xs text-slate-400">{getDeliverable(d.type)?.label ?? d.type}</div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className={d.engine === "claude" ? "text-brand" : ""}>{d.engine}</span>
                    <span>{new Date(d.createdAt).toLocaleDateString()}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
