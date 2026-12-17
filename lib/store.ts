import "server-only";
import { randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { del, list, put } from "@vercel/blob";
import defaults from "@/content/default.json";
import { contentSchema, type Content } from "./schema";

/**
 * Where dashboard changes are kept.
 * - On Vercel: a connected Blob store (free, no database to run).
 * - On your own computer: the .data folder.
 * Each save is a new file, so earlier versions can be restored.
 */
const KEEP = 15;
const PREFIX = "content/";
const LOCAL = path.join(process.cwd(), ".data");

export type Saved = { version: string; content: Content };
export type VersionInfo = { version: string; savedAt: string };

const hasBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const isLocal = () => !hasBlob() && !process.env.VERCEL;
export const canSave = () => hasBlob() || isLocal();

const original = (): Saved => ({ version: "original", content: contentSchema.parse(defaults) });
const newName = () => `${PREFIX}${new Date().toISOString().replace(/[:.]/g, "-")}-${randomBytes(9).toString("hex")}.json`;
const VERSION = /^content\/[\dTZ-]+-[a-f0-9]{18}\.json$/;
const toDate = (v: string) =>
  v.slice(PREFIX.length).replace(/^(\d{4}-\d\d-\d\d)T(\d\d)-(\d\d)-(\d\d)-(\d{3})Z.*$/, "$1T$2:$3:$4.$5Z");

async function all(): Promise<{ version: string; url: string }[]> {
  let found: { version: string; url: string }[] = [];
  if (hasBlob()) {
    const { blobs } = await list({ prefix: PREFIX, limit: 1000 });
    found = blobs.map((b) => ({ version: b.pathname, url: b.url }));
  } else if (isLocal()) {
    const names = await fs.readdir(path.join(LOCAL, "content")).catch(() => [] as string[]);
    found = names.map((n) => ({ version: PREFIX + n, url: path.join(LOCAL, "content", n) }));
  }
  return found.filter((f) => VERSION.test(f.version)).sort((a, b) => (a.version < b.version ? 1 : -1));
}

async function read(f: { version: string; url: string }): Promise<Saved> {
  let raw: string;
  if (hasBlob()) {
    const res = await fetch(f.url, { cache: "no-store" });
    if (!res.ok) throw new Error(`Saved content could not be read (${res.status})`);
    raw = await res.text();
  } else raw = await fs.readFile(f.url, "utf8");
  return { version: f.version, content: contentSchema.parse(JSON.parse(raw)) };
}

/** Throws if storage fails, so visitors keep the last good page instead of seeing old defaults. */
export async function loadLatest(): Promise<Saved> {
  const [newest] = await all();
  return newest ? read(newest) : original();
}

export async function loadVersion(version: string): Promise<Saved | null> {
  if (version === "original") return original();
  const f = (await all()).find((x) => x.version === version);
  return f ? read(f) : null;
}

export async function listVersions(): Promise<VersionInfo[]> {
  return (await all()).map((f) => ({ version: f.version, savedAt: toDate(f.version) }));
}

export async function saveContent(content: Content): Promise<string> {
  const version = newName();
  const body = JSON.stringify(content);
  if (hasBlob()) {
    await put(version, body, { access: "public", contentType: "application/json", addRandomSuffix: false });
  } else {
    await fs.mkdir(path.join(LOCAL, "content"), { recursive: true });
    await fs.writeFile(path.join(LOCAL, version), body);
  }
  // Tidying up old versions must never make a good save look like a failure.
  try {
    const old = (await all()).slice(KEEP);
    if (old.length) {
      if (hasBlob()) await del(old.map((o) => o.url));
      else await Promise.all(old.map((o) => fs.rm(o.url)));
    }
  } catch (e) {
    console.error("Old versions were not removed", e);
  }
  return version;
}

export async function saveUpload(name: string, data: Buffer, contentType: string): Promise<string> {
  const unique = name.replace(/(\.[a-z]+)$/, `-${randomBytes(6).toString("hex")}$1`);
  if (hasBlob()) {
    const { url } = await put(`uploads/${unique}`, data, { access: "public", contentType, addRandomSuffix: false });
    return url;
  }
  await fs.mkdir(path.join(LOCAL, "uploads"), { recursive: true });
  await fs.writeFile(path.join(LOCAL, "uploads", unique), data);
  return `/uploads/${unique}`;
}

export async function readLocalUpload(name: string): Promise<Buffer | null> {
  if (!isLocal() || !/^[a-z0-9-]+\.(webp|png|jpg|pdf)$/.test(name)) return null;
  return fs.readFile(path.join(LOCAL, "uploads", name)).catch(() => null);
}
