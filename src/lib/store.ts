import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

/**
 * Zero-dependency JSON file store for the prototype.
 *
 * Why not a real DB here? The prototype targets zero-setup local runs (and
 * restricted sandboxes where native/engine binaries can't be fetched). The
 * PRODUCTION data model is Prisma + Postgres — see prisma/schema.prisma and
 * docs/04-data-model.md. Every access goes through the small API below, so
 * swapping this file for a Prisma-backed implementation is mechanical.
 */

const DATA_DIR = path.join(process.cwd(), ".data");
const ONTOLOGY_FILE = path.join(DATA_DIR, "ontology.json");
const DELIVERABLES_FILE = path.join(DATA_DIR, "deliverables.json");

export interface DeliverableRecord {
  id: string;
  type: string;
  title: string;
  status: "draft" | "generating" | "ready" | "error";
  engine: "mock" | "claude";
  inputs: Record<string, string>;
  content: unknown | null; // GeneratedContent
  error?: string | null;
  createdAt: string; // ISO
}

async function ensureDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(file, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJson(file: string, value: unknown) {
  await ensureDir();
  await fs.writeFile(file, JSON.stringify(value, null, 2), "utf8");
}

// ---- Ontology (singleton) ----

export async function readOntologyRaw(): Promise<unknown | null> {
  return readJson<unknown | null>(ONTOLOGY_FILE, null);
}

export async function writeOntologyRaw(data: unknown): Promise<void> {
  await writeJson(ONTOLOGY_FILE, data);
}

// ---- Deliverables ----

export async function listDeliverables(): Promise<DeliverableRecord[]> {
  const all = await readJson<DeliverableRecord[]>(DELIVERABLES_FILE, []);
  return [...all].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function getDeliverableRecord(id: string): Promise<DeliverableRecord | null> {
  const all = await readJson<DeliverableRecord[]>(DELIVERABLES_FILE, []);
  return all.find((d) => d.id === id) ?? null;
}

export async function createDeliverableRecord(
  input: Omit<DeliverableRecord, "id" | "createdAt">,
): Promise<DeliverableRecord> {
  const all = await readJson<DeliverableRecord[]>(DELIVERABLES_FILE, []);
  const record: DeliverableRecord = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  all.push(record);
  await writeJson(DELIVERABLES_FILE, all);
  return record;
}
