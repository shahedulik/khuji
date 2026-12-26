import type { Metadata } from "next";
import { searchBusinesses } from "@/modules/directory/service";
import { DiscoveryExplorer } from "@/components/consumer/DiscoveryExplorer";

export const revalidate = 300; // Cookie-free ISR (5 minutes)

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ area: string; category: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const { area, category } = await params;
  const sp = await searchParams;
  const hasFilterQuery = Object.keys(sp).length > 0;

  return {
    title: `Best Verified ${category} in ${area}, Dhaka | KHUJI`,
    description: `Compare transaction-verified ratings for ${category} in ${area}, Dhaka on KHUJI.`,
    // Protect Vercel Origin Transfer & CPU from AI scraper query-string explosion
    robots: hasFilterQuery ? { index: false, follow: true } : { index: true, follow: true },
  };
}

export default async function AreaCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ area: string; category: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { area, category } = await params;
  const sp = await searchParams;

  let items: Awaited<ReturnType<typeof searchBusinesses>>["items"] = [];
  let dbOffline = false;

  try {
    const res = await searchBusinesses({
      areaSlug: area,
      categorySlug: category,
      query: sp.q,
      limit: 25,
    });
    items = res.items;
  } catch {
    dbOffline = true;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {dbOffline && (
        <div className="mb-6 rounded-3xl border border-cream-300 bg-sage p-4 text-sm text-pine">
          Connect <code>DATABASE_URL</code> and run <code>pnpm db:migrate</code> +{" "}
          <code>scripts/seed-dhaka-osm.py</code> to populate Dhaka listings.
        </div>
      )}

      <DiscoveryExplorer
        initialItems={items}
        initialQuery={sp.q ?? ""}
        initialArea={area}
        initialCategory={category}
        heading={`${category} in ${area}`}
        subheading={`Verified ${category} listings in ${area}, Dhaka.`}
      />
    </div>
  );
}
