"use client";

import { useEffect, useRef } from "react";
import {
  APIProvider,
  Map,
  AdvancedMarker,
  useMap,
  useAdvancedMarkerRef,
} from "@vis.gl/react-google-maps";
import { MarkerClusterer } from "@googlemaps/markerclusterer";
import type { Marker as ClustererMarker } from "@googlemaps/markerclusterer";
import { getCategory } from "@/lib/categories";
import type { Resource } from "@/lib/places";

type AdvancedMarkerElement = google.maps.marker.AdvancedMarkerElement;

interface MapViewProps {
  apiKey: string;
  center: { lat: number; lng: number };
  resources: Resource[];
  selectedId?: string;
  onSelect: (resource: Resource) => void;
}

function ClusteredMarkers({
  resources,
  selectedId,
  onSelect,
}: {
  resources: Resource[];
  selectedId?: string;
  onSelect: (resource: Resource) => void;
}) {
  const map = useMap();
  const clustererRef = useRef<MarkerClusterer | null>(null);
  const markersRef = useRef<Record<string, ClustererMarker>>({});

  useEffect(() => {
    if (!map) return;
    clustererRef.current = new MarkerClusterer({ map });
    return () => {
      clustererRef.current?.setMap(null);
      clustererRef.current = null;
    };
  }, [map]);

  const setMarkerRef = (id: string, marker: AdvancedMarkerElement | null) => {
    if (marker) markersRef.current[id] = marker;
    else delete markersRef.current[id];

    clustererRef.current?.clearMarkers();
    clustererRef.current?.addMarkers(Object.values(markersRef.current));
  };

  return (
    <>
      {resources.map((resource) => (
        <ResourceMarker
          key={resource.id}
          resource={resource}
          isSelected={resource.id === selectedId}
          onSelect={onSelect}
          setMarkerRef={setMarkerRef}
        />
      ))}
    </>
  );
}

function ResourceMarker({
  resource,
  isSelected,
  onSelect,
  setMarkerRef,
}: {
  resource: Resource;
  isSelected: boolean;
  onSelect: (resource: Resource) => void;
  setMarkerRef: (id: string, marker: AdvancedMarkerElement | null) => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  useEffect(() => {
    setMarkerRef(resource.id, marker);
    return () => setMarkerRef(resource.id, null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [marker, resource.id]);

  const category = getCategory(resource.category);

  return (
    <AdvancedMarker
      ref={markerRef}
      position={{ lat: resource.lat, lng: resource.lng }}
      onClick={() => onSelect(resource)}
    >
      <div
        style={{
          width: isSelected ? 26 : 20,
          height: isSelected ? 26 : 20,
          borderRadius: "50%",
          background: category.color,
          border: "2px solid white",
          boxShadow: "0 1px 3px rgba(0,0,0,0.4)",
        }}
      />
    </AdvancedMarker>
  );
}

export default function MapView({ apiKey, center, resources, selectedId, onSelect }: MapViewProps) {
  const mapId = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || "DEMO_MAP_ID";

  return (
    <APIProvider apiKey={apiKey}>
      <Map
        mapId={mapId}
        defaultCenter={center}
        defaultZoom={13}
        gestureHandling="greedy"
        disableDefaultUI={false}
        mapTypeControl={false}
        fullscreenControl={false}
        style={{ width: "100%", height: "100%" }}
      >
        <AdvancedMarker position={center}>
          <div
            style={{
              width: 16,
              height: 16,
              borderRadius: "50%",
              background: "#378ADD",
              border: "3px solid white",
              boxShadow: "0 0 0 2px rgba(55,138,221,0.4)",
            }}
          />
        </AdvancedMarker>
        <ClusteredMarkers resources={resources} selectedId={selectedId} onSelect={onSelect} />
      </Map>
    </APIProvider>
  );
}
