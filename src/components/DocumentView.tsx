import type { GeneratedContent } from "@/lib/deliverables/content";

/**
 * The "document" template: renders GeneratedContent into a clean, brand-themed
 * page suitable for on-screen preview and print-to-PDF. Other templates
 * (HTML email, PPTX, landing page) would consume the same GeneratedContent.
 */
export function DocumentView({
  content,
  brandColor = "#4f46e5",
  companyName,
}: {
  content: GeneratedContent;
  brandColor?: string;
  companyName?: string;
}) {
  return (
    <article className="print-full mx-auto max-w-3xl rounded-lg border border-slate-200 bg-white p-10 shadow-sm">
      <header className="border-b-2 pb-4" style={{ borderColor: brandColor }}>
        {companyName && (
          <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: brandColor }}>
            {companyName}
          </div>
        )}
        <h1 className="mt-1 text-3xl font-bold text-ink">{content.title}</h1>
        {content.subtitle && <p className="mt-1 text-lg text-slate-500">{content.subtitle}</p>}
      </header>

      {content.summary && (
        <p className="mt-6 text-slate-700 doc-body">{content.summary}</p>
      )}

      <div className="mt-8 space-y-8">
        {content.sections.map((s, i) => (
          <section key={i}>
            <h2 className="text-xl font-semibold text-ink" style={{ color: brandColor }}>
              {s.heading}
            </h2>
            {s.body && (
              <div className="mt-2 doc-body text-slate-700">
                {s.body.split(/\n{2,}/).map((para, j) => (
                  <p key={j}>{para}</p>
                ))}
              </div>
            )}
            {s.bullets && s.bullets.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-700">
                {s.bullets.map((b, j) => (
                  <li key={j}>{b}</li>
                ))}
              </ul>
            )}
            {s.table && (
              <div className="mt-3 overflow-x-auto">
                {s.table.caption && <div className="mb-1 text-sm font-medium text-slate-500">{s.table.caption}</div>}
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr>
                      {s.table.columns.map((c, j) => (
                        <th
                          key={j}
                          className="border-b-2 px-3 py-2 text-left font-semibold"
                          style={{ borderColor: brandColor }}
                        >
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {s.table.rows.map((row, ri) => (
                      <tr key={ri} className="odd:bg-slate-50">
                        {row.map((cell, ci) => (
                          <td key={ci} className="border-b border-slate-100 px-3 py-2 text-slate-700">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}
      </div>

      {content.callToAction && (
        <div className="mt-10 rounded-md p-4 text-center font-semibold text-white" style={{ background: brandColor }}>
          {content.callToAction}
        </div>
      )}
    </article>
  );
}
