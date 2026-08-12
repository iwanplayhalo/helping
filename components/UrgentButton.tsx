"use client";

import { useState } from "react";
import { AlertTriangle, X, Phone } from "lucide-react";

const HOTLINES = [
  { label: "988 Suicide & Crisis Lifeline", number: "988", note: "Call or text, 24/7" },
  { label: "211 (food, shelter, financial help)", number: "211", note: "Call or text your zip to 898211" },
  { label: "National Domestic Violence Hotline", number: "18007997233", note: "1-800-799-7233" },
];

export default function UrgentButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="absolute left-3 top-3 z-20 flex items-center gap-1.5 rounded-full border border-red-300 bg-red-50 px-3 py-2 text-sm font-medium text-red-800 shadow-sm dark:border-red-900 dark:bg-red-950 dark:text-red-200"
      >
        <AlertTriangle size={16} />
        Need help right now
      </button>

      {open && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 sm:items-center"
          onClick={() => setOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-t-2xl border border-black/10 bg-white p-5 shadow-lg sm:rounded-2xl dark:border-white/10 dark:bg-zinc-900"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-medium">If you need help right now</h2>
              <button onClick={() => setOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">
              These lines are free, confidential, and available now.
            </p>
            <ul className="space-y-2">
              {HOTLINES.map((line) => (
                <li key={line.number}>
                  <a
                    href={`tel:${line.number}`}
                    className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2.5 dark:border-zinc-700"
                  >
                    <span>
                      <span className="block text-sm font-medium">{line.label}</span>
                      <span className="block text-xs text-zinc-500 dark:text-zinc-400">{line.note}</span>
                    </span>
                    <Phone size={16} className="shrink-0 text-red-600" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
