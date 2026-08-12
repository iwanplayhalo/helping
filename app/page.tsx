"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import LocationBar from "@/components/LocationBar";
import FilterChips from "@/components/FilterChips";
import MapView from "@/components/MapView";
import ResourceBottomSheet from "@/components/ResourceBottomSheet";
import UrgentButton from "@/components/UrgentButton";
import { CATEGORIES, CategoryId } from "@/lib/categories";
import { milesBetween } from "@/lib/geo";
import type { Resource, ResourceDetail } from "@/lib/places";

interface LatLng {
  lat: number;
  lng: number;
}

const ALL_CATEGORY_IDS = new Set(CATEGORIES.map((c) => c.id));

export default function Home() {
  const mapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  const [location, setLocation] = useState<LatLng | null>(null);
  const [locationLabel, setLocationLabel] = useState("Finding your location…");
  const [locating, setLocating] = useState(true);

  const [resources, setResources] = useState<Resource[]>([]);
  const [loadingResources, setLoadingResources] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [activeCategories, setActiveCategories] = useState<Set<CategoryId>>(ALL_CATEGORY_IDS);

  const [selected, setSelected] = useState<Resource | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<ResourceDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const locateFromBrowser = useCallback(() => {
    setLocating(true);
    setLocationLabel("Finding your location…");

    if (!navigator.geolocation) {
      setLocating(false);
      setLocationLabel("Location unavailable — tap to enter an address");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
        setLocationLabel("Your current location");
        setLocating(false);
      },
      () => {
        setLocating(false);
        setLocationLabel("Location unavailable — tap to enter an address");
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }, []);

  const locateFromAddress = useCallback(async (address: string) => {
    setLocating(true);
    setLocationLabel("Finding that address…");
    try {
      const res = await fetch(`/api/geocode?address=${encodeURIComponent(address)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not find that address");
      setLocation({ lat: data.lat, lng: data.lng });
      setLocationLabel(data.formattedAddress);
    } catch (err) {
      setLocationLabel(err instanceof Error ? err.message : "Could not find that address");
    } finally {
      setLocating(false);
    }
  }, []);

  useEffect(() => {
    // Kicks off the browser Geolocation API on mount; setState happens inside its async callback.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    locateFromBrowser();
  }, [locateFromBrowser]);

  useEffect(() => {
    if (!location) return;

    let cancelled = false;
    // Resetting loading/error state before a fetch keyed on `location` — synchronizing with
    // an external system (the search API), not derivable from render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoadingResources(true);
    setSearchError(null);

    fetch(`/api/search?lat=${location.lat}&lng=${location.lng}&categories=all`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data.error) throw new Error(data.error);
        setResources(data.resources ?? []);
      })
      .catch((err) => {
        if (!cancelled) setSearchError(err instanceof Error ? err.message : "Search failed");
      })
      .finally(() => {
        if (!cancelled) setLoadingResources(false);
      });

    return () => {
      cancelled = true;
    };
  }, [location]);

  const visibleResources = useMemo(
    () => resources.filter((r) => activeCategories.has(r.category)),
    [resources, activeCategories]
  );

  const toggleCategory = (id: CategoryId) => {
    setActiveCategories((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectResource = (resource: Resource) => {
    setSelected(resource);
    setExpanded(false);
    setSelectedDetail(null);
    setDetailLoading(true);

    fetch(`/api/place/${resource.id}?category=${resource.category}`)
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) setSelectedDetail(data);
      })
      .finally(() => setDetailLoading(false));
  };

  return (
    <div className="relative flex h-dvh flex-col">
      <LocationBar
        label={locationLabel}
        loading={locating}
        onUseCurrentLocation={locateFromBrowser}
        onManualAddress={locateFromAddress}
      />
      <FilterChips
        active={activeCategories}
        onToggle={toggleCategory}
        onSelectAll={() => setActiveCategories(new Set(ALL_CATEGORY_IDS))}
      />

      <div className="relative flex-1">
        {location ? (
          mapsApiKey ? (
            <MapView
              apiKey={mapsApiKey}
              center={location}
              resources={visibleResources}
              selectedId={selected?.id}
              onSelect={selectResource}
            />
          ) : (
            <div className="flex h-full items-center justify-center px-6 text-center text-sm text-zinc-500">
              Set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY in .env.local to render the map (see
              .env.local.example).
            </div>
          )
        ) : (
          <div className="flex h-full items-center justify-center px-6 text-center text-sm text-zinc-500">
            {locating ? "Finding your location…" : "Enter an address above to see nearby help."}
          </div>
        )}

        {loadingResources && (
          <div className="absolute left-1/2 top-3 -translate-x-1/2 rounded-full bg-black/70 px-3 py-1 text-xs text-white">
            Searching nearby resources&hellip;
          </div>
        )}
        {searchError && (
          <div className="absolute left-1/2 top-3 -translate-x-1/2 rounded-full bg-red-600 px-3 py-1 text-xs text-white">
            {searchError}
          </div>
        )}

        <UrgentButton />
      </div>

      {selected && location && (
        <ResourceBottomSheet
          resource={selected}
          detail={selectedDetail}
          detailLoading={detailLoading}
          distanceMiles={milesBetween(location, selected)}
          expanded={expanded}
          onToggleExpanded={() => setExpanded((e) => !e)}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
