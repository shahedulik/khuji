import type { Metadata } from "next";
import { AreaSearchControls } from "@/components/AreaSearchControls";
import { DhakaMapView } from "@/components/DhakaMapView";
import { searchBusinesses } from "@/modules/directory/service";

export const metadata: Metadata = {
  title: "Search Dhaka Businesses | KHUJI",
  description: "Search local businesses and verified reviews across Dhaka.",
  robots: { index: false, follow: true },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string | string[];
    area?: string | string[];
    category?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q : "";
  const area = typeof params.area === "string" ? params.area : "";
  const category = typeof params.category === "string" ? params.category : "";

  let items: Awaited<ReturnType<typeof searchBusinesses>>["items"] = [];
  let unavailable = false;
  try {
    const result = await searchBusinesses({
      query: query || undefined,
      areaSlug: area || undefined,
      categorySlug: category || undefined,
      limit: 25,
    });
    items = result.items;
  } catch {
    unavailable = true;
  }

  const pins = items
    .filter((item): item is typeof item & { lat: number; lng: number } =>
      item.lat !== null && item.lng !== null
    )
    .map((item) => ({
      slug: item.slug,
      nameEn: item.nameEn,
      nameBn: item.nameBn,
      lat: item.lat,
      lng: item.lng,
      bayesianScore: item.bayesianScore,
    }));

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wide text-pine">Dhaka directory</p>
        <h1 className="text-3xl font-extrabold text-pine">Search local businesses</h1>
        <p className="text-sm text-pine/75">
          {query ? `Results for “${query}”` : "Explore verified local listings across Dhaka."}
        </p>
      </header>
      {unavailable && (
        <p role="status" className="rounded-xl border border-sage bg-sage p-4 text-sm text-pine">
          Search is temporarily unavailable. Please try again shortly.
        </p>
      )}
      <DhakaMapView pins={pins} />
      <AreaSearchControls
        initialItems={items}
        areaSlug={area || undefined}
        categorySlug={category || undefined}
        initialQuery={query}
      />
    </div>
  );
}
