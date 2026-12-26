import registry from "@config/verticals.json";

type VerticalRecord = {
  categories: string[];
};

type VerticalsFile = {
  defaultLaunchAreas: string[];
  verticals: Record<string, VerticalRecord>;
};

const data = registry as VerticalsFile;

const AREA_COPY: Record<string, { nameEn: string; nameBn: string }> = {
  gulshan: { nameEn: "Gulshan", nameBn: "গুলশান" },
  banani: { nameEn: "Banani", nameBn: "বনানী" },
  dhanmondi: { nameEn: "Dhanmondi", nameBn: "ধানমন্ডি" },
  uttara: { nameEn: "Uttara", nameBn: "উত্তরা" },
  "uttara-east": { nameEn: "Uttara East", nameBn: "উত্তরা পূর্ব" },
  "uttara-west": { nameEn: "Uttara West", nameBn: "উত্তরা পশ্চিম" },
};

function titleFromSlug(slug: string): string {
  return slug
    .split(/[-_]/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export const DHAKA_AREAS = data.defaultLaunchAreas.map((slug) => ({
  slug,
  nameEn: AREA_COPY[slug]?.nameEn ?? titleFromSlug(slug),
  nameBn: AREA_COPY[slug]?.nameBn ?? titleFromSlug(slug),
}));

const CATEGORY_SEO: Record<string, { labelEn: string; description: string }> = {
  dining: {
    labelEn: "Dining",
    description: "Compare transaction-verified dining spots across Dhaka on KHUJI.",
  },
  cafes: {
    labelEn: "Cafes",
    description: "Find receipt- and QR-verified cafes in Dhaka with public trust scores.",
  },
  cafe: {
    labelEn: "Cafe",
    description: "Browse verified cafe listings in Dhaka, including Bangla and Banglish search.",
  },
  restaurants: {
    labelEn: "Restaurants",
    description: "Discover Dhaka restaurants ranked by Bayesian trust scores and verified reviews.",
  },
  restaurant: {
    labelEn: "Restaurant",
    description: "Search verified restaurant listings across Dhaka neighbourhoods on KHUJI.",
  },
  fast_food: {
    labelEn: "Fast Food",
    description: "See verified fast-food counters in Dhaka with receipt-backed reviews.",
  },
  bakery: {
    labelEn: "Bakery",
    description: "Explore verified bakeries in Dhaka and compare public trust scores.",
  },
  food: {
    labelEn: "Food",
    description: "Search verified food businesses in Dhaka without paid review suppression.",
  },
  retail: {
    labelEn: "Retail",
    description: "Compare bKash and Nagad TrxID-verified retail shops across Dhaka.",
  },
  shops: {
    labelEn: "Shops",
    description: "Browse verified Dhaka shops with public ratings and neighbourhood filters.",
  },
  shop: {
    labelEn: "Shop",
    description: "Find verified shop listings in Dhaka on the KHUJI trust index.",
  },
  grocery: {
    labelEn: "Grocery",
    description: "Discover verified grocery stores in Dhaka with transaction-backed reviews.",
  },
  supermarket: {
    labelEn: "Supermarket",
    description: "Compare verified supermarkets in Dhaka using public KHUJI trust scores.",
  },
  clothing: {
    labelEn: "Clothing",
    description: "Browse verified clothing stores in Dhaka with receipt-backed reviews.",
  },
  electronics: {
    labelEn: "Electronics",
    description: "Find verified electronics shops in Dhaka and read public customer reviews.",
  },
  clinics: {
    labelEn: "Clinics",
    description: "Compare verified clinics in Dhaka with public ratings and neighbourhood search.",
  },
  clinic: {
    labelEn: "Clinic",
    description: "Search verified clinic listings in Dhaka on the KHUJI directory.",
  },
  hospital: {
    labelEn: "Hospital",
    description: "Browse verified hospital listings in Dhaka with public trust scores.",
  },
  doctor: {
    labelEn: "Doctor",
    description: "Find verified doctor practices in Dhaka and compare public reviews.",
  },
  dental: {
    labelEn: "Dental",
    description: "Discover verified dental clinics in Dhaka with receipt-backed feedback.",
  },
  diagnostics: {
    labelEn: "Diagnostics",
    description: "Compare verified diagnostic centres in Dhaka on the KHUJI index.",
  },
  pharmacy: {
    labelEn: "Pharmacy",
    description: "Search verified pharmacies in Dhaka with public ratings and area filters.",
  },
};

const seenCategories = new Set<string>();
export const KHUJI_CATEGORIES = Object.values(data.verticals)
  .flatMap((vertical) => vertical.categories)
  .filter((slug) => {
    if (seenCategories.has(slug)) return false;
    seenCategories.add(slug);
    return true;
  })
  .map((slug) => {
    const copy = CATEGORY_SEO[slug];
    const labelEn = copy?.labelEn ?? titleFromSlug(slug);
    return {
      slug,
      labelEn,
      title: `Verified ${labelEn} in Dhaka | KHUJI`,
      description:
        copy?.description ??
        `Compare transaction-verified ${labelEn.toLowerCase()} listings across Dhaka on KHUJI.`,
    };
  });

export function getKhujiCategory(slug: string) {
  return KHUJI_CATEGORIES.find((category) => category.slug === slug) ?? null;
}
