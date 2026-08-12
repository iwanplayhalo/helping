import { NextRequest, NextResponse } from "next/server";
import { isCategoryId } from "@/lib/categories";
import { getPlaceDetails } from "@/lib/places";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const category = req.nextUrl.searchParams.get("category") ?? "";

  if (!isCategoryId(category)) {
    return NextResponse.json({ error: "Valid category is required" }, { status: 400 });
  }

  try {
    const detail = await getPlaceDetails(id, category);
    return NextResponse.json(detail);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to load place details" }, { status: 502 });
  }
}
