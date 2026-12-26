import { searchBusinesses } from "@/modules/directory/service";
import { DiscoveryExplorer } from "@/components/consumer/DiscoveryExplorer";

export const revalidate = 300;

export default async function DiscoverPage() {
  let items: Awaited<ReturnType<typeof searchBusinesses>>["items"] = [];

  try {
    const res = await searchBusinesses({ limit: 30 });
    items = res.items;
  } catch {
    items = [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <DiscoveryExplorer
        initialItems={items}
        heading="Discover Dhaka"
        subheading="Search verified businesses by name, neighbourhood, or category."
      />
    </div>
  );
}
