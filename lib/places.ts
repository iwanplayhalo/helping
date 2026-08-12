import { Category, CategoryId } from "./categories";
import { cacheGet, cacheSet, geoCacheKey } from "./cache";

const PLACES_BASE = "https://places.googleapis.com/v1/places";
const SEARCH_RADIUS_METERS = 16000; // ~10 miles

export interface Resource {
  id: string;
  name: string;
  category: CategoryId;
  lat: number;
  lng: number;
  address?: string;
  isOpenNow?: boolean;
  phone?: string;
  website?: string;
}

export interface ResourceDetail extends Resource {
  weekdayDescriptions?: string[];
  rating?: number;
  userRatingCount?: number;
}

function apiKey(): string {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) {
    throw new Error(
      "GOOGLE_PLACES_API_KEY is not set. Add it to .env.local (see .env.local.example)."
    );
  }
  return key;
}

interface SearchTextPlace {
  id: string;
  displayName?: { text?: string };
  location?: { latitude?: number; longitude?: number };
  formattedAddress?: string;
  currentOpeningHours?: { openNow?: boolean };
  internationalPhoneNumber?: string;
  websiteUri?: string;
}

interface SearchTextResponse {
  places?: SearchTextPlace[];
}

export async function searchCategory(
  category: Category,
  lat: number,
  lng: number
): Promise<Resource[]> {
  const cacheKey = geoCacheKey(lat, lng, `search:${category.id}`);
  const cached = cacheGet<Resource[]>(cacheKey);
  if (cached) return cached;

  const res = await fetch(`${PLACES_BASE}:searchText`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey(),
      "X-Goog-FieldMask": [
        "places.id",
        "places.displayName",
        "places.location",
        "places.formattedAddress",
        "places.currentOpeningHours.openNow",
        "places.internationalPhoneNumber",
        "places.websiteUri",
      ].join(","),
    },
    body: JSON.stringify({
      textQuery: category.query,
      locationBias: {
        circle: {
          center: { latitude: lat, longitude: lng },
          radius: SEARCH_RADIUS_METERS,
        },
      },
      maxResultCount: 15,
    }),
  });

  if (!res.ok) {
    throw new Error(`Places search failed for ${category.id}: ${res.status} ${await res.text()}`);
  }

  const data: SearchTextResponse = await res.json();

  const resources: Resource[] = (data.places ?? [])
    .filter((p) => p.location?.latitude != null && p.location?.longitude != null)
    .map((p) => ({
      id: p.id,
      name: p.displayName?.text ?? "Unnamed location",
      category: category.id,
      lat: p.location!.latitude!,
      lng: p.location!.longitude!,
      address: p.formattedAddress,
      isOpenNow: p.currentOpeningHours?.openNow,
      phone: p.internationalPhoneNumber,
      website: p.websiteUri,
    }));

  cacheSet(cacheKey, resources);
  return resources;
}

interface PlaceDetailsResponse {
  id: string;
  displayName?: { text?: string };
  location?: { latitude?: number; longitude?: number };
  formattedAddress?: string;
  currentOpeningHours?: { openNow?: boolean; weekdayDescriptions?: string[] };
  internationalPhoneNumber?: string;
  websiteUri?: string;
  rating?: number;
  userRatingCount?: number;
}

export async function getPlaceDetails(
  placeId: string,
  category: CategoryId
): Promise<ResourceDetail> {
  const cacheKey = `details:${placeId}`;
  const cached = cacheGet<ResourceDetail>(cacheKey);
  if (cached) return cached;

  const res = await fetch(`${PLACES_BASE}/${placeId}`, {
    headers: {
      "X-Goog-Api-Key": apiKey(),
      "X-Goog-FieldMask": [
        "id",
        "displayName",
        "location",
        "formattedAddress",
        "currentOpeningHours",
        "internationalPhoneNumber",
        "websiteUri",
        "rating",
        "userRatingCount",
      ].join(","),
    },
  });

  if (!res.ok) {
    throw new Error(`Place details failed for ${placeId}: ${res.status} ${await res.text()}`);
  }

  const p: PlaceDetailsResponse = await res.json();

  const detail: ResourceDetail = {
    id: p.id,
    name: p.displayName?.text ?? "Unnamed location",
    category,
    lat: p.location?.latitude ?? 0,
    lng: p.location?.longitude ?? 0,
    address: p.formattedAddress,
    isOpenNow: p.currentOpeningHours?.openNow,
    weekdayDescriptions: p.currentOpeningHours?.weekdayDescriptions,
    phone: p.internationalPhoneNumber,
    website: p.websiteUri,
    rating: p.rating,
    userRatingCount: p.userRatingCount,
  };

  cacheSet(cacheKey, detail, 60 * 60 * 1000);
  return detail;
}
