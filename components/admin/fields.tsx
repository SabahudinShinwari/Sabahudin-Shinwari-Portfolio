"use client";

import { useId, useRef, useState } from "react";

export type Field = {
  key: string;
  label: string;
  type?: "text" | "area" | "link" | "lines" | "tags" | "image" | "file" | "toggle";
  help?: string;
  placeholder?: string;
};
export type Row = Record<string, unknown>;

const input = "w-full rounded-lg border-[1.5px] border-line bg-ground px-3.5 py-2.5 text-ink placeholder:text-soft/70 focus:border-g4 focus:outline-none focus-visible:outline-none";

/** Shrinks a photo in the browser so the site stays fast and the upload stays small. */
async function shrink(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error("This picture could not be opened. Use a JPG, PNG or WebP file.");
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/webp", 0.84));
  if (!blob) throw new Error("This picture could not be prepared. Try another one.");
  const ext = blob.type === "image/webp" ? "webp" : "png";
  return new File([blob], file.name.replace(/\.[^.]*$/, "") + `.${ext}`, { type: blob.type });
}

export function FieldInput({ field, value, onChange }: { field: Field; value: unknown; onChange: (v: unknown) => void }) {
  const id = useId();
  const help = field.help ? `${id}-help` : undefined;

  if (field.type === "toggle")
    return (
      <label className="flex items-start gap-3">
        <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="mt-1 size-5 accent-ink" />
        <span><span className="font-semibold">{field.label}</span>{field.help && <span className="block text-[0.95rem] text-soft">{field.help}</span>}</span>
      </label>
    );

  return (
    <div>
      {field.type === "image" || field.type === "file" ? (
        <p id={`${id}-label`} className="mb-1.5 font-semibold">{field.label}</p>
      ) : (
        <label htmlFor={id} className="mb-1.5 block font-semibold">{field.label}</label>
      )}
      {field.type === "area" ? (
        <textarea id={id} aria-describedby={help} rows={4} value={String(value ?? "")} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} className={`${input} field-sizing-content min-h-28`} />
      ) : field.type === "lines" ? (
        <Split id={id} help={help} by={"\n"} value={(value as string[]) ?? []} onChange={onChange} />
      ) : field.type === "tags" ? (
        <Split id={id} help={help} by="," value={(value as string[]) ?? []} onChange={onChange} />
      ) : field.type === "image" || field.type === "file" ? (
        <Upload id={id} image={field.type === "image"} value={String(value ?? "")} onChange={onChange} />
      ) : (
        <input id={id} aria-describedby={help} type="text" inputMode={field.type === "link" ? "url" : undefined} value={String(value ?? "")} placeholder={field.placeholder ?? (field.type === "link" ? "https://" : undefined)} onChange={(e) => onChange(e.target.value)} className={input} />
      )}
      {field.help && <p id={help} className="mt-1.5 text-[0.95rem] text-soft">{field.help}</p>}
    </div>
  );
}

/** Text box for a list. Keeps exactly what is being typed, and saves the cleaned-up list. */
function Split({ id, help, by, value, onChange }: { id: string; help?: string; by: "\n" | ","; value: string[]; onChange: (v: string[]) => void }) {
  const join = by === "," ? ", " : "\n";
  const parse = (t: string) => t.split(by).map((x) => x.trim()).filter(Boolean);
  const [typed, setTyped] = useState(() => value.join(join));
  const shown = parse(typed).join("\u0000") === value.join("\u0000") ? typed : value.join(join);
  return (
    <textarea
      id={id} aria-describedby={help} rows={by === "," ? 2 : 4} value={shown}
      onChange={(e) => { setTyped(e.target.value); onChange(parse(e.target.value)); }}
      className={`${input} field-sizing-content`}
    />
  );
}

function Upload({ id, image, value, onChange }: { id: string; image: boolean; value: string; onChange: (v: string) => void }) {
  const picker = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const send = async (file: File) => {
    setBusy(true);
    setError("");
    try {
      const ready = image ? await shrink(file) : file;
      if (ready.size > 4 * 1024 * 1024) throw new Error("Files must be smaller than 4 MB.");
      const form = new FormData();
      form.append("file", ready);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "The upload did not finish. Try again.");
      onChange(data.url);
    } catch (e) {
      setError(e instanceof TypeError ? "No connection. Check your internet and try again." : (e as Error).message);
    }
    setBusy(false);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {image && value && <img src={value} alt="" className="h-24 max-w-44 rounded-lg border border-line bg-white object-contain" />}
        <button type="button" aria-describedby={`${id}-label`} className="btn btn-line" disabled={busy} onClick={() => picker.current?.click()}>
          {busy ? "Uploading" : value ? `Replace ${image ? "picture" : "PDF"}` : `Upload ${image ? "picture" : "PDF"}`}
        </button>
        {!image && value && <a className="link" href={value} target="_blank" rel="noopener">View current file</a>}
        {value && <button type="button" className="link text-soft" onClick={() => onChange("")}>Remove</button>}
      </div>
      <input
        ref={picker} type="file" hidden accept={image ? "image/jpeg,image/png,image/webp" : "application/pdf"}
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void send(f); }}
      />
      {error && <p role="alert" className="mt-2 font-medium text-g3">{error}</p>}
    </div>
  );
}

const Icon = ({ d }: { d: string }) => <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
const small = "grid size-11 place-items-center rounded-lg text-soft hover:bg-ground hover:text-ink disabled:opacity-30";

export function Move({ name, index, count, move }: { name: string; index: number; count: number; move: (to: number) => void }) {
  return (
    <>
      <button type="button" className={small} disabled={index === 0} onClick={() => move(index - 1)} aria-label={`Move ${name} up`} title="Move up"><Icon d="M4 12l6-6 6 6" /></button>
      <button type="button" className={small} disabled={index === count - 1} onClick={() => move(index + 1)} aria-label={`Move ${name} down`} title="Move down"><Icon d="M4 8l6 6 6-6" /></button>
    </>
  );
}

export const moved = <T,>(items: T[], from: number, to: number) => {
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};

/** Add, edit, hide, reorder, copy and delete the items in any list. */
export function ListEditor({ noun, fields, items, blank, titleKey = "title", subtitle, onChange, onDelete }: {
  noun: string; fields: Field[]; items: Row[]; blank: Row; titleKey?: string;
  subtitle?: (r: Row) => string; onChange: (items: Row[]) => void; onDelete: (name: string, undo: () => void) => void;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const set = (i: number, patch: Row) => onChange(items.map((x, n) => (n === i ? { ...x, ...patch } : x)));
  const canHide = "visible" in blank;

  return (
    <div>
      <button type="button" className="btn btn-main" onClick={() => { onChange([{ ...structuredClone(blank) }, ...items]); setOpen(0); }}>Add {noun}</button>
      {items.length === 0 && <p className="mt-6 text-soft">Nothing here yet. This section stays off the site until you add something.</p>}
      <ul className="mt-6 flex flex-col gap-3">
        {items.map((item, i) => {
          const name = String(item[titleKey] || "") || `Untitled ${noun}`;
          const isOpen = open === i;
          return (
            <li key={i} className="rounded-xl border border-line bg-surface">
              <div className="flex flex-wrap items-center gap-1 p-2 pl-4">
                <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : i)} className="min-w-0 flex-1 basis-60 py-2 text-left">
                  <span className={`block font-semibold ${canHide && !item.visible ? "text-soft" : ""}`}>{name}</span>
                  <span className="block truncate text-[0.95rem] text-soft">{canHide && !item.visible ? "Hidden from the site" : subtitle?.(item)}</span>
                </button>
                <button type="button" onClick={() => setOpen(isOpen ? null : i)} className="btn btn-line" aria-label={`${isOpen ? "Close" : "Edit"} ${name}`}>{isOpen ? "Close" : "Edit"}</button>
                <Move name={name} index={i} count={items.length} move={(to) => { onChange(moved(items, i, to)); setOpen(null); }} />
              </div>
              {isOpen && (
                <div className="border-t border-line p-5">
                  <div className="flex flex-col gap-6">
                    {fields.map((f) => <FieldInput key={f.key} field={f} value={item[f.key]} onChange={(v) => set(i, { [f.key]: v })} />)}
                    {canHide && <FieldInput field={{ key: "visible", label: "Show on the site", type: "toggle" }} value={item.visible} onChange={(v) => set(i, { visible: v })} />}
                  </div>
                  <div className="mt-7 flex flex-wrap gap-3 border-t border-line pt-5">
                    <button type="button" className="btn btn-line" onClick={() => { onChange([...items.slice(0, i + 1), structuredClone(item), ...items.slice(i + 1)]); setOpen(i + 1); }}>Make a copy</button>
                    <button type="button" className="btn btn-line text-g3" onClick={() => { const before = items; onChange(items.filter((_, n) => n !== i)); setOpen(null); onDelete(name, () => onChange(before)); }}>Delete {noun}</button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
