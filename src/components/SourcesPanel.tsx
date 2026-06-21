import { useState } from "react";
import {
  DISCOUNT_SOURCES,
  INDEXATION_SOURCES,
  type Source,
} from "../sources";
import type { CGTMethod } from "../types";

interface Props {
  method: CGTMethod;
}

export default function SourcesPanel({ method }: Props) {
  const [open, setOpen] = useState(false);
  const primary =
    method === "indexation" ? INDEXATION_SOURCES : DISCOUNT_SOURCES;
  const secondary =
    method === "indexation" ? DISCOUNT_SOURCES : INDEXATION_SOURCES;
  const primaryTitle =
    method === "indexation"
      ? "Indexation method — primary sources"
      : "Discount method — primary sources";
  const secondaryTitle =
    method === "indexation"
      ? "Reference: current 50% discount rules"
      : "Reference: post-1 July 2027 indexation regime";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white">
      <button
        onClick={() => setOpen((s) => !s)}
        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
        aria-expanded={open}
      >
        <div className="flex items-center gap-2">
          <svg
            className="h-4 w-4 text-slate-500"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          </svg>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Data sources &amp; references
          </span>
          <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
            {primary.length + secondary.length}
          </span>
        </div>
        <svg
          className={`h-3.5 w-3.5 text-slate-400 transition ${open ? "rotate-180" : ""}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="space-y-4 border-t border-slate-100 px-4 py-3">
          <Group title={primaryTitle} sources={primary} active />
          <Group title={secondaryTitle} sources={secondary} />
        </div>
      )}
    </section>
  );
}

function Group({
  title,
  sources,
  active,
}: {
  title: string;
  sources: Source[];
  active?: boolean;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <span
          className={`h-1.5 w-1.5 rounded-full ${active ? "bg-indigo-500" : "bg-slate-300"}`}
        />
        <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">
          {title}
        </h4>
      </div>
      <ul className="space-y-1.5">
        {sources.map((s) => (
          <li
            key={s.url}
            className="rounded-lg border border-slate-100 bg-slate-50/60 px-3 py-2"
          >
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-800 group-hover:text-indigo-700">
                  {s.title}
                </div>
                <div className="mt-0.5 text-[10px] text-slate-500">
                  {s.publisher}
                </div>
                {s.note && (
                  <div className="mt-1 text-[11px] leading-snug text-slate-600">
                    {s.note}
                  </div>
                )}
              </div>
              <svg
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-indigo-600"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M7 17 17 7" />
                <path d="M7 7h10v10" />
              </svg>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
