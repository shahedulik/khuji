import { searchBusinesses } from "@/modules/directory/service";
import { DiscoveryExplorer } from "@/components/consumer/DiscoveryExplorer";

export const metadata = { robots: { index: false, follow: true } };

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; area?: string | string[]; category?: string | string[] }>;
}) {
  const sp = await searchParams;
  const q = firstParam(sp.q);
  const area = firstParam(sp.area);
  const category = firstParam(sp.category);

  let items: Awaited<ReturnType<typeof searchBusinesses>>["items"] = [];

  try {
    const res = await searchBusinesses({
      query: q || undefined,
      areaSlug: area || undefined,
      categorySlug: category || undefined,
      limit: 30,
    });
    items = res.items;
  } catch {
    items = [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <DiscoveryExplorer
        initialItems={items}
        initialQuery={q}
        initialArea={area}
        initialCategory={category}
        heading="Search"
        subheading="Results stay unindexed so filter URLs do not explode the public cache."
      />
    </div>
  );
}
