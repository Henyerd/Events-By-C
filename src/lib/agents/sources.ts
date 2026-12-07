import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type {
  ResearchCategory,
  StructuredIntake,
  VendorCandidate,
} from "./types";

// ---------------------------------------------------------------------------
// External data the agents work with: our own partner vendors (Supabase) and
// live Calgary businesses (Google Places). These are plain functions, not AI.
// ---------------------------------------------------------------------------

export async function fetchPartnerVendors(
  categories: readonly ResearchCategory[],
): Promise<VendorCandidate[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("vendors")
    .select("*")
    .eq("is_partner", true)
    .in("category", [...categories]);
  if (error) throw new Error(`Supabase vendors query failed: ${error.message}`);

  return (data ?? []).map((v) => ({
    id: `partner:${v.id}`,
    source: "partner" as const,
    category: v.category as ResearchCategory,
    name: v.name,
    address: null,
    website: null,
    rating: null,
    rating_count: null,
    price_from: v.price_from === null ? null : Number(v.price_from),
    price_to: v.price_to === null ? null : Number(v.price_to),
    // Partner venue prices are per-guest packages (see types.ts).
    price_unit: v.category === "venue" ? ("per_guest" as const) : null,
    capacity: v.capacity,
    package_details: v.package_details,
    description: v.description,
  }));
}

// Narrow field mask: Google bills by the fields requested, so we ask only for
// what the shortlist actually uses.
const PLACES_FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.rating",
  "places.userRatingCount",
  "places.websiteUri",
  "places.businessStatus",
].join(",");

type PlacesResponse = {
  places?: {
    id: string;
    displayName?: { text: string };
    formattedAddress?: string;
    rating?: number;
    userRatingCount?: number;
    websiteUri?: string;
    businessStatus?: string;
  }[];
};

const EVENT_LABEL: Record<StructuredIntake["event_type"], string> = {
  wedding: "wedding",
  corporate: "corporate event",
  milestone: "party",
  other: "event",
};

const QUERY_TEMPLATE: Record<ResearchCategory, (label: string) => string> = {
  venue: (label) => `${label} venues in Calgary`,
  catering: (label) => `${label} catering in Calgary`,
  decor: (label) => `${label} decor rentals and florists in Calgary`,
  photography: (label) => `${label} photographers in Calgary`,
};

export function placesQuery(
  category: ResearchCategory,
  eventType: StructuredIntake["event_type"],
) {
  return QUERY_TEMPLATE[category](EVENT_LABEL[eventType]);
}

export async function searchPlaces(
  category: ResearchCategory,
  eventType: StructuredIntake["event_type"],
): Promise<VendorCandidate[]> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) throw new Error("GOOGLE_PLACES_API_KEY is not set");

  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": PLACES_FIELD_MASK,
    },
    body: JSON.stringify({
      textQuery: placesQuery(category, eventType),
      pageSize: 6,
      regionCode: "CA",
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    throw new Error(`Places API ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }

  const json = (await res.json()) as PlacesResponse;
  return (json.places ?? [])
    .filter((p) => !p.businessStatus || p.businessStatus === "OPERATIONAL")
    .map((p) => ({
      id: `places:${p.id}`,
      source: "google_places" as const,
      category,
      name: p.displayName?.text ?? "Unknown",
      address: p.formattedAddress ?? null,
      website: p.websiteUri ?? null,
      rating: p.rating ?? null,
      rating_count: p.userRatingCount ?? null,
      price_from: null,
      price_to: null,
      price_unit: null,
      capacity: null,
      package_details: null,
      description: null,
    }));
}
