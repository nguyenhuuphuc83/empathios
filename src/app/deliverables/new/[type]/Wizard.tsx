"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Question } from "@/lib/deliverables/registry";

export function Wizard({ type, fields }: { type: string; fields: Question[] }) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (id: string, value: string) => setAnswers((a) => ({ ...a, [id]: value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/deliverables", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, answers }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong");
        setSubmitting(false);
        return;
      }
      router.push(`/deliverables/${data.id}`);
    } catch {
      setError("Network error");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {fields.map((q) => (
        <div key={q.id}>
          <label className="block text-sm font-medium text-ink">
            {q.label}
            {q.required && <span className="text-red-500"> *</span>}
          </label>
          {q.help && <p className="mt-0.5 text-xs text-slate-500">{q.help}</p>}

          {q.type === "textarea" ? (
            <textarea
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
              rows={3}
              placeholder={q.placeholder}
              value={answers[q.id] ?? ""}
              onChange={(e) => set(q.id, e.target.value)}
            />
          ) : q.type === "select" ? (
            <select
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
              value={answers[q.id] ?? ""}
              onChange={(e) => set(q.id, e.target.value)}
            >
              <option value="">Select…</option>
              {(q.options ?? []).map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          ) : (
            <input
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
              placeholder={q.placeholder}
              value={answers[q.id] ?? ""}
              onChange={(e) => set(q.id, e.target.value)}
            />
          )}
        </div>
      ))}

      {error && <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-600 disabled:opacity-60"
      >
        {submitting ? "Generating…" : "Generate deliverable"}
      </button>
      {submitting && (
        <p className="text-xs text-slate-500">Grounding in your ontology and drafting — this can take a few seconds.</p>
      )}
    </form>
  );
}
