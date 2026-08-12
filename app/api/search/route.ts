import { NextRequest, NextResponse } from "next/server";
import { CATEGORIES, isCategoryId } from "@/lib/categories";
import { searchCategory, Resource } from "@/lib/places";

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const lat = Number(params.get("lat"));
  const lng = Number(params.get("lng"));
  const categoriesParam = params.get("categories") ?? "all";

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json({ error: "lat and lng are required" }, { status: 400 });
  }

  const categories =
    categoriesParam === "all"
      ? CATEGORIES
      : CATEGORIES.filter((c) =>
          categoriesParam.split(",").some((id) => isCategoryId(id) && id === c.id)
        );

  try {
    const results = await Promise.all(
      categories.map((category) => searchCategory(category, lat, lng))
    );

    const byId = new Map<string, Resource>();
    for (const resource of results.flat()) {
      if (!byId.has(resource.id)) byId.set(resource.id, resource);
    }

    return NextResponse.json({ resources: Array.from(byId.values()) });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to search nearby resources" }, { status: 502 });
  }
}
