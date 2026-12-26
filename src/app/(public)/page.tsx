import Link from "next/link";

export const revalidate = 3600;

const LAUNCH_AREAS = [
  { slug: "gulshan", nameEn: "Gulshan", nameBn: "গুলশান" },
  { slug: "banani", nameEn: "Banani", nameBn: "বনানী" },
  { slug: "dhanmondi", nameEn: "Dhanmondi", nameBn: "ধানমন্ডি" },
  { slug: "uttara", nameEn: "Uttara", nameBn: "উত্তরা" },
];

const VERTICALS = [
  { slug: "cafes", label: "Dining & Cafes", desc: "QR bill & receipt-verified Dhaka food spots" },
  { slug: "retail", label: "F-Commerce & Retail", desc: "bKash/Nagad TrxID verified stores" },
  { slug: "clinics", label: "Clinics & Salons", desc: "High-trust local service providers" },
];

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-pine p-6 text-cream shadow-sm sm:p-8">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Verified Local Trust for Dhaka — খুঁজি
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-sage sm:text-base">
          Search in Bangla or Banglish. Every verified review is backed by hashed bKash/Nagad TrxID,
          receipt proof, or counter QR bill tokens — never paid suppression.
        </p>

        <form action="/search" method="GET" className="mt-6 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            name="q"
            placeholder="Search 'kacchi dmd', 'বনানী কফি', 'tehari'..."
            className="flex-1 rounded-xl bg-cream px-4 py-3 text-sm text-pine focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-xl bg-lime px-6 py-3 text-sm font-bold text-pine hover:bg-lime/90"
          >
            Search Dhaka
          </button>
        </form>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-pine">Dhaka Launch Wedge Areas</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {LAUNCH_AREAS.map((area) => (
            <Link
              key={area.slug}
              href={`/dhaka/${area.slug}/cafes`}
              className="rounded-xl border border-sage bg-sage p-4 transition hover:border-pine"
            >
              <div className="font-bold text-pine">{area.nameEn}</div>
              <div className="text-xs text-pine/70">{area.nameBn}</div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-pine">Verticals</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {VERTICALS.map((v) => (
            <Link
              key={v.slug}
              href={`/dhaka/gulshan/${v.slug}`}
              className="rounded-xl border border-sage bg-sage p-5 hover:border-pine"
            >
              <div className="font-bold text-pine">{v.label}</div>
              <p className="mt-1 text-xs text-pine/75">{v.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
