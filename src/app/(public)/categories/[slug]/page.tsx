import type { Metadata } from "next";
import { searchBusinesses } from "@/modules/directory/service";
import { DiscoveryExplorer } from "@/components/consumer/DiscoveryExplorer";
import { getKhujiCategory, KHUJI_CATEGORIES } from "@/lib/frontend-catalog";

export const revalidate = 300;

export function generateStaticParams() {
  return KHUJI_CATEGORIES.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = getKhujiCategory(slug);
  if (!category) {
    return {
      title: `Verified ${slug} in Dhaka | KHUJI`,
      description: `Compare transaction-verified ${slug} listings across Dhaka on KHUJI.`,
    };
  }

  return {
    title: category.title,
    description: category.description,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getKhujiCategory(slug);

  let items: Awaited<ReturnType<typeof searchBusinesses>>["items"] = [];

  try {
    const res = await searchBusinesses({
      categorySlug: slug,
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
        initialCategory={slug}
        heading={category?.labelEn ?? slug}
        subheading={category?.description ?? `Verified ${slug} listings in Dhaka.`}
      />
    </div>
  );
}
