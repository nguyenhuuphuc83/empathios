import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Credence",
  description: "AI-powered sales, marketing & go-to-market deliverables, grounded in your ontology.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen flex flex-col">
          <header className="no-print border-b border-slate-200 bg-white">
            <div className="mx-auto max-w-6xl px-6 h-14 flex items-center justify-between">
              <Link href="/" className="flex items-center gap-2 font-semibold text-ink">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-brand text-white text-sm">C</span>
                Credence
              </Link>
              <nav className="flex items-center gap-6 text-sm text-slate-600">
                <Link href="/" className="hover:text-ink">Dashboard</Link>
                <Link href="/ontology" className="hover:text-ink">Ontology</Link>
                <Link href="/deliverables" className="hover:text-ink">Deliverables</Link>
              </nav>
            </div>
          </header>
          <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-8">{children}</main>
          <footer className="no-print border-t border-slate-200 py-6 text-center text-xs text-slate-400">
            Credence prototype · ontology → question → deliverable
          </footer>
        </div>
      </body>
    </html>
  );
}
