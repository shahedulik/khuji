"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TurnstileWidget } from "@/components/TurnstileWidget";

async function recordTermsConsent(): Promise<void> {
  const response = await fetch("/api/user/consents", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ consentType: "tos", policyVersion: "2026.1" }),
  });
  const payload = (await response.json()) as { error?: string };
  if (!response.ok) throw new Error(payload.error ?? "Could not record your consent.");
}

export function SignInForm() {
  const router = useRouter();
  const [step, setStep] = useState<"request" | "verify">("request");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [consented, setConsented] = useState(false);
  const [verified, setVerified] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("completeConsent") !== "2026.1" ||
      window.sessionStorage.getItem("khuji_pending_tos_2026.1") !== "1") return;

    let active = true;
    setBusy(true);
    fetch("/api/auth/get-session", { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not verify your signed-in session.");
        const payload = (await response.json()) as { user?: { id?: string } };
        if (!payload.user?.id) throw new Error("Google sign-in did not create a session.");
        await recordTermsConsent();
        window.sessionStorage.removeItem("khuji_pending_tos_2026.1");
        if (active) {
          router.replace("/");
          router.refresh();
        }
      })
      .catch((oauthError: unknown) => {
        if (active) setError(oauthError instanceof Error ? oauthError.message : "Could not record consent.");
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  async function recordConsentAndContinue() {
    setBusy(true);
    setError(null);
    try {
      await recordTermsConsent();
      router.replace("/");
      router.refresh();
    } catch (consentError) {
      setError(consentError instanceof Error ? consentError.message : "Could not record your consent.");
    } finally {
      setBusy(false);
    }
  }

  async function requestCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, turnstileToken: turnstileToken || undefined }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(payload.error ?? "Could not send a sign-in code.");
      setStep("verify");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not send a sign-in code.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!consented) {
      setError("Please accept the 2026.1 Terms and Privacy Policy to continue.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const verifyResponse = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, displayName: displayName || undefined }),
      });
      const verifyPayload = (await verifyResponse.json()) as { error?: string };
      if (!verifyResponse.ok) throw new Error(verifyPayload.error ?? "The code could not be verified.");
      setVerified(true);
      await recordConsentAndContinue();
    } catch (verifyError) {
      setError(verifyError instanceof Error ? verifyError.message : "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  async function continueWithGoogle() {
    if (!consented) {
      setError("Please accept the 2026.1 Terms and Privacy Policy to continue.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      window.sessionStorage.setItem("khuji_pending_tos_2026.1", "1");
      const response = await fetch("/api/auth/signin/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const payload = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !payload.url) {
        throw new Error(payload.error ?? "Google sign-in is unavailable.");
      }
      window.location.assign(payload.url);
    } catch (oauthError) {
      window.sessionStorage.removeItem("khuji_pending_tos_2026.1");
      setError(oauthError instanceof Error ? oauthError.message : "Google sign-in is unavailable.");
      setBusy(false);
    }
  }

  return (
    <section className="space-y-5 rounded-2xl border border-sage bg-cream p-5 shadow-sm sm:p-6">
      <div>
        <h1 className="text-2xl font-extrabold text-pine">Sign in to KHUJI</h1>
        <p className="mt-1 text-sm text-pine/75">
          Google is the quickest option. Email codes are available as a fallback.
        </p>
      </div>
      {verified ? (
        <div className="space-y-3 rounded-lg bg-sage p-4">
          <p className="text-sm text-pine">Your code was verified. Complete the consent record to finish signing in.</p>
          <button
            type="button"
            onClick={() => void recordConsentAndContinue()}
            disabled={busy}
            className="w-full rounded-lg bg-pine px-4 py-2.5 text-sm font-semibold text-cream disabled:opacity-50"
          >
            {busy ? "Recording consent..." : "Record consent and continue"}
          </button>
        </div>
      ) : (
        <>
          <label className="flex items-start gap-2 text-xs leading-5 text-pine/80">
            <input
              type="checkbox"
              checked={consented}
              onChange={(event) => setConsented(event.target.checked)}
              className="mt-1"
              required
            />
            <span>
              I agree to the <a href="/terms" className="font-semibold text-pine underline">Terms of Service</a>
              {" "}and <a href="/privacy" className="font-semibold text-pine underline">Privacy Policy</a> (version 2026.1).
            </span>
          </label>
          <button
            type="button"
            onClick={() => void continueWithGoogle()}
            disabled={busy || !consented}
            className="w-full rounded-xl bg-pine px-4 py-3 text-sm font-bold text-cream hover:bg-brand-700 disabled:opacity-50"
          >
            Continue with Google
          </button>
          <div className="flex items-center gap-3 text-xs text-pine/50">
            <span className="h-px flex-1 bg-sage" />
            or use email
            <span className="h-px flex-1 bg-sage" />
          </div>
          {step === "request" ? (
            <form onSubmit={requestCode} className="space-y-3">
              <label className="block text-sm font-medium text-pine">
                Email
                <input
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={180}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-pine/20 bg-cream px-3 py-2 text-pine"
                />
              </label>
              <TurnstileWidget onToken={setTurnstileToken} />
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-lg border border-pine px-4 py-2.5 text-sm font-semibold text-pine disabled:opacity-50"
              >
                {busy ? "Sending..." : "Send 6-digit email code"}
              </button>
            </form>
          ) : (
            <form onSubmit={verifyCode} className="space-y-3">
              <p className="text-sm text-pine/75">Enter the six-digit code sent to {email}.</p>
              <label className="block text-sm font-medium text-pine">
                Display name (optional)
                <input
                  value={displayName}
                  maxLength={80}
                  onChange={(event) => setDisplayName(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-pine/20 bg-cream px-3 py-2 text-pine"
                />
              </label>
              <input
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                aria-label="6-digit verification code"
                className="w-full rounded-lg border border-pine/20 bg-cream px-3 py-2 text-center text-xl tracking-[0.4em] text-pine"
              />
              <button
                type="submit"
                disabled={busy || !consented}
                className="w-full rounded-lg bg-pine px-4 py-2.5 text-sm font-semibold text-cream disabled:opacity-50"
              >
                {busy ? "Verifying..." : "Verify code and continue"}
              </button>
              <button
                type="button"
                onClick={() => setStep("request")}
                className="w-full text-xs font-medium text-pine/75 underline"
              >
                Use a different email
              </button>
            </form>
          )}
        </>
      )}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </section>
  );
}
