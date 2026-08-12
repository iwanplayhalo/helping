"use client";

import { useState } from "react";
import { MapPin, ChevronDown, Loader2 } from "lucide-react";

interface LocationBarProps {
  label: string;
  loading: boolean;
  onUseCurrentLocation: () => void;
  onManualAddress: (address: string) => void;
}

export default function LocationBar({
  label,
  loading,
  onUseCurrentLocation,
  onManualAddress,
}: LocationBarProps) {
  const [editing, setEditing] = useState(false);
  const [address, setAddress] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (address.trim()) {
      onManualAddress(address.trim());
      setEditing(false);
    }
  };

  if (editing) {
    return (
      <form
        onSubmit={submit}
        className="flex items-center gap-2 border-b border-black/10 px-4 py-3 dark:border-white/10"
      >
        <MapPin size={18} className="shrink-0 text-blue-600" />
        <input
          autoFocus
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Enter your city or zip code"
          className="flex-1 border-none bg-transparent text-sm outline-none"
        />
        <button
          type="button"
          onClick={() => {
            setEditing(false);
            onUseCurrentLocation();
          }}
          className="shrink-0 text-xs font-medium text-blue-600"
        >
          Use my location
        </button>
      </form>
    );
  }

  return (
    <button
      onClick={() => setEditing(true)}
      className="flex w-full items-center gap-2 border-b border-black/10 px-4 py-3 text-left dark:border-white/10"
    >
      {loading ? (
        <Loader2 size={18} className="shrink-0 animate-spin text-blue-600" />
      ) : (
        <MapPin size={18} className="shrink-0 text-blue-600" />
      )}
      <span className="flex-1 truncate text-sm font-medium">{label}</span>
      <ChevronDown size={16} className="shrink-0 text-zinc-400" />
    </button>
  );
}
