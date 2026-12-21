"use client";

import { useRef, useState } from "react";

type Item = { title: string; org: string; date: string; image: string; link: string };

/** Awards and certificates. Pictures open larger in place. */
export function Proof({ items, grid }: { items: Item[]; grid?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Item | null>(null);
  const show = (i: Item) => {
    setOpen(i);
    dialog.current?.showModal();
  };
  const pictures = grid ? items.filter((i) => i.image) : [];
  const rows = grid ? items.filter((i) => !i.image) : items;

  return (
    <>
      {pictures.length > 0 && (
        <ul className="grid gap-x-8 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
          {pictures.map((i, n) => (
            <li key={n}>
              <button onClick={() => show(i)} aria-label={`View certificate: ${i.title}`} className="wiggle wiggle-big block w-full overflow-hidden rounded-lg border border-line bg-white transition-colors hover:border-ink">
                <img src={i.image} alt="" loading="lazy" className="aspect-[1.4] w-full object-contain" />
              </button>
              <h3 className="mt-4 font-semibold leading-snug">{i.title}</h3>
              <p className="mt-1 text-soft">{i.org}</p>
              <p className="text-soft">{i.date} {i.link && <Verify i={i} />}</p>
            </li>
          ))}
        </ul>
      )}
      {rows.length > 0 && (
        <ul className={`divide-y divide-line border-y border-line ${pictures.length ? "mt-14" : ""}`}>
          {rows.map((i, n) => (
            <li key={n} className="grid items-baseline gap-x-10 gap-y-1 py-5 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div>
                <h3 className="text-lg font-semibold leading-snug">{i.title}</h3>
                <p className="text-soft">{i.org}</p>
                {(i.image || i.link) && (
                  <p className="mt-1 flex gap-5 font-semibold">
                    {i.image && <button className="link" onClick={() => show(i)} aria-label={`View certificate: ${i.title}`}>View certificate</button>}
                    {i.link && <Verify i={i} />}
                  </p>
                )}
              </div>
              {i.date && <p className="text-soft sm:text-right">{i.date}</p>}
            </li>
          ))}
        </ul>
      )}
      <dialog
        ref={dialog}
        aria-label={open?.title}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-auto w-[min(62rem,100%-2rem)] rounded-xl bg-surface p-4 text-ink"
      >
        {open && (
          <>
            <img src={open.image} alt={`Certificate: ${open.title}, ${open.org}`} className="max-h-[78vh] w-full rounded-md bg-white object-contain" />
            <div className="mt-4 flex items-center justify-between gap-6">
              <p className="font-semibold">{open.title}</p>
              <button className="btn btn-line" onClick={() => dialog.current?.close()}>Close</button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}

const Verify = ({ i }: { i: Item }) => (
  <a className="link font-semibold text-ink" href={i.link} target="_blank" rel="noopener noreferrer" aria-label={`Open link for ${i.title}`}>Open link</a>
);
