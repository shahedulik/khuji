import { ImageResponse } from "next/og";
import { getBusinessBySlug } from "@/modules/directory/service";

export const alt = "KHUJI verified business profile";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 300;

function card({
  name,
  area,
  category,
  score,
  total,
  verified,
  fallback = false,
}: {
  name: string;
  area?: string;
  category?: string;
  score?: string;
  total?: number;
  verified?: number;
  fallback?: boolean;
}) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "#103830",
          color: "#F8F8F0",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 58,
              height: 58,
              borderRadius: 16,
              background: "#D0E870",
              color: "#103830",
              fontSize: 30,
              fontWeight: 800,
            }}
          >
            খুঁ
          </div>
          <div style={{ display: "flex", fontSize: 30, fontWeight: 800 }}>KHUJI</div>
          <div
            style={{
              display: "flex",
              marginLeft: 12,
              borderRadius: 999,
              background: "#E8F0E0",
              color: "#103830",
              padding: "8px 16px",
              fontSize: 18,
              fontWeight: 700,
            }}
          >
            VERIFIED DHAKA LISTING
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", fontSize: 60, lineHeight: 1.1, fontWeight: 800, color: "#F8F8F0" }}>
            {name}
          </div>
          {!fallback && (
            <div style={{ display: "flex", fontSize: 26, color: "#E8F0E0" }}>
              {area} · {category}
            </div>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: 32, marginTop: 8 }}>
            {!fallback && (
              <>
                <div style={{ display: "flex", color: "#D0E870", fontSize: 40, fontWeight: 800 }}>
                  ★ {score}
                </div>
                <div style={{ display: "flex", fontSize: 22, color: "#E8F0E0" }}>
                  {total} reviews · {verified} verified
                </div>
              </>
            )}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 20, color: "#E8F0E0" }}>
          Discover trusted places across Dhaka · khuji
        </div>
      </div>
    ),
    { ...size }
  );
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  try {
    const resolved = await getBusinessBySlug((await params).slug);
    if (resolved.kind === "found") {
      const { business, bayesianScore } = resolved;
      return card({
        name: business.nameEn,
        area: business.areaSlug,
        category: business.categorySlug,
        score: bayesianScore.toFixed(2),
        total: business.ratingCount,
        verified: business.verifiedRatingCount,
      });
    }
  } catch (error) {
    console.error("Could not load business for Open Graph image.", error);
  }

  return card({ name: "Discover trusted Dhaka businesses", fallback: true });
}
