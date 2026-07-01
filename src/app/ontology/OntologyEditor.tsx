"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Ontology } from "@/lib/ontology";

const EMPTY_TEMPLATE = {
  company: { name: "", description: "" },
  offerings: [],
  valuePropositions: [],
  icps: [],
  personas: [],
  markets: [],
  customerProof: [],
  brand: { voice: "", tone: "", colors: { primary: "#4f46e5", secondary: "#0f172a", accent: "#f59e0b" }, dos: [], donts: [] },
  guardrails: { approvedClaims: [], compliance: [], prohibited: [] },
};

export function OntologyEditor({ initial }: { initial: Ontology | null }) {
  const router = useRouter();
  const [text, setText] = useState(() => JSON.stringify(initial ?? EMPTY_TEMPLATE, null, 2));
  const [status, setStatus] = useState<{ kind: "idle" | "saved" | "error"; message?: string }>({ kind: "idle" });
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    setStatus({ kind: "idle" });

    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch (e) {
      setStatus({ kind: "error", message: `Invalid JSON: ${(e as Error).message}` });
      setSaving(false);
      return;
    }

    try {
      const res = await fetch("/api/ontology", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const data = await res.json();
      if (!res.ok) {
        const issues = data.issues
          ? data.issues.map((i: { path: (string | number)[]; message: string }) => `• ${i.path.join(".")}: ${i.message}`).join("\n")
          : data.error;
        setStatus({ kind: "error", message: issues || "Save failed" });
      } else {
        setStatus({ kind: "saved", message: "Saved. New deliverables will use this ontology." });
        router.refresh();
      }
    } catch {
      setStatus({ kind: "error", message: "Network error" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-slate-500">
        Prototype editor: the ontology is edited as validated JSON (schema in <code>src/lib/ontology.ts</code>). The
        production plan replaces this with structured, section-by-section forms.
      </p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
        className="h-[520px] w-full rounded-lg border border-slate-300 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 focus:border-brand focus:outline-none"
      />
      <div className="flex items-center gap-3">
        <button
          onClick={save}
          disabled={saving}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-indigo-600 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save ontology"}
        </button>
        {status.kind === "saved" && <span className="text-sm text-green-600">{status.message}</span>}
      </div>
      {status.kind === "error" && (
        <pre className="whitespace-pre-wrap rounded-md bg-red-50 p-3 text-xs text-red-700">{status.message}</pre>
      )}
    </div>
  );
}
