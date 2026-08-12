"use client";

import { Navigation, Phone, Globe, X, Loader2 } from "lucide-react";
import { getCategory } from "@/lib/categories";
import type { Resource, ResourceDetail } from "@/lib/places";

interface ResourceBottomSheetProps {
  resource: Resource;
  detail: ResourceDetail | null;
  detailLoading: boolean;
  distanceMiles: number;
  expanded: boolean;
  onToggleExpanded: () => void;
  onClose: () => void;
}

export default function ResourceBottomSheet({
  resource,
  detail,
  detailLoading,
  distanceMiles,
  expanded,
  onToggleExpanded,
  onClose,
}: ResourceBottomSheetProps) {
  const category = getCategory(resource.category);
  const isOpenNow = detail?.isOpenNow ?? resource.isOpenNow;

  return (
    <div className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-md">
      <div className="rounded-t-2xl border border-b-0 border-black/10 bg-white shadow-[0_-4px_16px_rgba(0,0,0,0.12)] dark:border-white/10 dark:bg-zinc-900">
        <button
          onClick={onToggleExpanded}
          className="flex w-full items-center justify-center py-2"
          aria-label={expanded ? "Collapse details" : "Expand details"}
        >
          <span
            className={`h-1 w-9 rounded-full bg-zinc-300 transition-transform dark:bg-zinc-700 ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </button>

        <div className="flex items-start gap-3 px-4 pb-4">
          <div
            className="mt-0.5 h-9 w-9 shrink-0 rounded-full"
            style={{ backgroundColor: category.color }}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-medium">{resource.name}</p>
              {isOpenNow !== undefined && (
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                    isOpenNow
                      ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200"
                      : "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200"
                  }`}
                >
                  {isOpenNow ? "Open now" : "Closed"}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {distanceMiles.toFixed(1)} mi away &middot; {category.label}
            </p>

            {expanded && (
              <div className="mt-3 space-y-2 text-sm">
                {detailLoading && (
                  <p className="flex items-center gap-2 text-zinc-500">
                    <Loader2 size={14} className="animate-spin" /> Loading details&hellip;
                  </p>
                )}
                {detail?.address && <p className="text-zinc-600 dark:text-zinc-300">{detail.address}</p>}
                {detail?.weekdayDescriptions && (
                  <ul className="text-xs text-zinc-500 dark:text-zinc-400">
                    {detail.weekdayDescriptions.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <div className="mt-3 grid grid-cols-3 gap-2">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${resource.lat},${resource.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-lg border border-zinc-300 py-2 text-xs font-medium dark:border-zinc-700"
              >
                <Navigation size={14} /> Directions
              </a>
              {(detail?.phone) ? (
                <a
                  href={`tel:${detail.phone}`}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-zinc-300 py-2 text-xs font-medium dark:border-zinc-700"
                >
                  <Phone size={14} /> Call
                </a>
              ) : (
                <span className="flex items-center justify-center gap-1.5 rounded-lg border border-zinc-200 py-2 text-xs font-medium text-zinc-400 dark:border-zinc-800">
                  <Phone size={14} /> Call
                </span>
              )}
              {detail?.website ? (
                <a
                  href={detail.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-zinc-300 py-2 text-xs font-medium dark:border-zinc-700"
                >
                  <Globe size={14} /> Website
                </a>
              ) : (
                <span className="flex items-center justify-center gap-1.5 rounded-lg border border-zinc-200 py-2 text-xs font-medium text-zinc-400 dark:border-zinc-800">
                  <Globe size={14} /> Website
                </span>
              )}
            </div>
          </div>
          <button onClick={onClose} aria-label="Close" className="shrink-0 text-zinc-400">
            <X size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
