import Link from "next/link";
import { notFound } from "next/navigation";
import { getBusinessBySlug } from "@/modules/directory/service";
import { verifyQrTokenFormat } from "@/modules/reviews/qr-tokens";
import { PrivateQrRecoveryForm } from "@/components/PrivateQrRecoveryForm";
import { LocalizedBusinessName } from "@/components/LocalizedBusinessName";

export const revalidate = 60;

/**
 * Printable Counter/Table QR Funnel (/f/{slug}?t=kjqr...).
 * STRICT NEUTRALITY RULE: Always gives consumers equal access to write a Verified Public Review
 * alongside optional direct manager recovery — never gates or suppresses negative public reviews.
 */
export default async function CounterQrFunnelPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  const { slug } = await params;
  const { t } = await searchParams;
  const resolved = await getBusinessBySlug(slug);

  if (resolved.kind !== "found") {
    notFound();
  }

  const { business } = resolved;
  const hasValidToken = Boolean(t && verifyQrTokenFormat(t, business.id));

  return (
    <div className="mx-auto max-w-lg space-y-6 rounded-2xl border border-sage bg-cream p-5 shadow-sm sm:p-6">
      <div>
        <span className="rounded-full bg-sage px-2.5 py-1 text-xs font-semibold text-pine">
          {hasValidToken ? "Verified Visit QR Detected (2x Trust Weight)" : "KHUJI Counter Check-In"}
        </span>
        <h1 className="mt-3 text-2xl font-extrabold text-pine">
          <LocalizedBusinessName nameEn={business.nameEn} nameBn={business.nameBn} />
        </h1>
      </div>

      <p className="text-sm text-pine/80">
        Share your honest experience in 30 seconds. Paying merchants can never hide or delete
        verified public reviews on KHUJI.
      </p>

      <div className={`grid gap-3 ${hasValidToken ? "sm:grid-cols-2" : ""}`}>
        <Link
          href={`/p/${business.slug}${hasValidToken && t ? `?qr=${encodeURIComponent(t)}` : ""}`}
          className="flex min-h-14 items-center justify-center rounded-xl bg-pine px-4 py-3 text-center text-sm font-bold text-cream hover:bg-brand-700"
        >
          Write a Verified Public Review ★
        </Link>
        {hasValidToken && t && (
          <PrivateQrRecoveryForm businessId={business.id} qrToken={t} />
        )}
      </div>
      {hasValidToken && (
        <p className="text-center text-xs text-pine/70">
          Private recovery is optional. Your public review remains equally available.
        </p>
      )}
    </div>
  );
}
