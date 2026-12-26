"use client";

import { useMemo, useState } from "react";
import type { BusinessSearchCard } from "@/modules/directory/service";
import { BusinessCard } from "@/components/consumer/BusinessCard";
import { DhakaMapView } from "@/components/DhakaMapView";
import { DHAKA_AREAS, KHUJI_CATEGORIES } from "@/lib/frontend-catalog";

type SortKey = "trusted" | "reviewed" | "nearest";
type ViewMode = "list" | "map";

type SearchPayload = {
  items?: BusinessSearchCard[];
  radiusUsedMeters?: number | null;
  error?: string;
};

function straightLineDistanceMeters(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number
): number {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const earthRadiusMeters = 6_371_000;
  const latDelta = radians(toLat - fromLat);
  const lngDelta = radians(toLng - fromLng);
  const a =
    Math.sin(latDelta / 2) ** 2 +
    Math.cos(radians(fromLat)) * Math.cos(radians(toLat)) * Math.sin(lngDelta / 2) ** 2;
  return earthRadiusMeters * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatRadius(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  const km = meters / 1000;
  return `${km >= 10 ? km.toFixed(0) : km.toFixed(1)} km`;
}

function syncDiscoveryUrl(query: string, area: string, category: string) {
  const url = new URL(window.location.href);
  const next = new URLSearchParams(url.search);
  const setOrDelete = (key: string, value: string) => {
    if (value) next.set(key, value);
    else next.delete(key);
  };
  setOrDelete("q", query.trim());
  setOrDelete("area", area);
  setOrDelete("category", category);
  const qs = next.toString();
  window.history.replaceState(null, "", qs ? `${url.pathname}?${qs}` : url.pathname);
}

export function DiscoveryExplorer({
  initialItems,
  initialQuery = "",
  initialArea = "",
  initialCategory = "",
  initialRadiusMeters = null,
  heading,
  subheading,
}: {
  initialItems: BusinessSearchCard[];
  initialQuery?: string;
  initialArea?: string;
  initialCategory?: string;
  initialRadiusMeters?: number | null;
  heading?: string;
  subheading?: string;
}) {
  const [items, setItems] = useState(initialItems);
  const [query, setQuery] = useState(initialQuery);
  const [area, setArea] = useState(initialArea);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState<SortKey>("trusted");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [view, setView] = useState<ViewMode>("list");
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [radiusUsedMeters, setRadiusUsedMeters] = useState<number | null>(initialRadiusMeters);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [geoMessage, setGeoMessage] = useState<string | null>(null);

  const geoActive = location !== null;

  const visibleItems = useMemo(() => {
    const filtered = verifiedOnly ? items.filter((item) => item.verifiedRatingCount > 0) : items;
    const ranked = [...filtered];
    ranked.sort((a, b) => {
      if (sort === "reviewed") return b.ratingCount - a.ratingCount;
      if (sort === "nearest" && location) {
        const distance = (item: BusinessSearchCard) =>
          item.lat !== null && item.lng !== null
            ? straightLineDistanceMeters(location.lat, location.lng, item.lat, item.lng)
            : Number.POSITIVE_INFINITY;
        return distance(a) - distance(b);
      }
      return b.bayesianScore - a.bayesianScore;
    });
    return ranked;
  }, [items, verifiedOnly, sort, location]);

  const mapPins = visibleItems
    .filter((item): item is BusinessSearchCard & { lat: number; lng: number } => item.lat !== null && item.lng !== null)
    .map((item) => ({
      slug: item.slug,
      nameEn: item.nameEn,
      nameBn: item.nameBn,
      lat: item.lat,
      lng: item.lng,
      bayesianScore: item.bayesianScore,
    }));

  async function runSearch(options?: {
    coords?: { lat: number; lng: number } | null;
    nextQuery?: string;
    nextArea?: string;
    nextCategory?: string;
  }) {
    const nextQuery = options?.nextQuery ?? query;
    const nextArea = options?.nextArea ?? area;
    const nextCategory = options?.nextCategory ?? category;
    const coords = options?.coords === undefined ? location : options.coords;

    setLoading(true);
    setError(null);
    syncDiscoveryUrl(nextQuery, nextArea, nextCategory);

    const params = new URLSearchParams();
    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    if (nextCategory) params.set("category", nextCategory);
    if (coords) {
      params.set("lat", String(coords.lat));
      params.set("lng", String(coords.lng));
    } else if (nextArea) {
      params.set("area", nextArea);
    }

    try {
      const response = await fetch(`/api/search?${params.toString()}`);
      const payload = (await response.json()) as SearchPayload;
      if (!response.ok || !payload.items) {
        throw new Error(payload.error ?? "Search is temporarily unavailable.");
      }
      setItems(payload.items);
      setRadiusUsedMeters(payload.radiusUsedMeters ?? null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Search is temporarily unavailable.");
    } finally {
      setLoading(false);
    }
  }

  function searchNearMe() {
    if (!navigator.geolocation) {
      setGeoMessage("This device cannot share a location. Try an area filter instead.");
      return;
    }
    setLoading(true);
    setGeoMessage(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setLocation(coords);
        setSort("nearest");
        void runSearch({ coords });
      },
      (geoError) => {
        setLoading(false);
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setGeoMessage("Location permission was denied. Choose a Dhaka area or search by name instead.");
          return;
        }
        setGeoMessage("Could not read your location. Choose a Dhaka area or try again.");
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 60_000 }
    );
  }

  function clearFilters() {
    setQuery("");
    setArea(initialArea);
    setCategory(initialCategory);
    setSort("trusted");
    setVerifiedOnly(false);
    setLocation(null);
    setRadiusUsedMeters(initialRadiusMeters);
    setGeoMessage(null);
    setError(null);
    setItems(initialItems);
    syncDiscoveryUrl("", initialArea, initialCategory);
  }

  return (
    <section className="space-y-6" aria-label="Discover Dhaka businesses">
      {(heading || subheading) && (
        <header className="space-y-2">
          {heading ? <h1 className="text-3xl font-semibold tracking-tight text-pine">{heading}</h1> : null}
          {subheading ? <p className="max-w-2xl text-sm text-moss">{subheading}</p> : null}
        </header>
      )}

      <form
        className="space-y-4 rounded-3xl border border-cream-300 bg-white p-4 sm:p-5"
        onSubmit={(event) => {
          event.preventDefault();
          void runSearch();
        }}
      >
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="min-w-0 flex-1">
            <span className="sr-only">Search businesses</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search cafes, kacchi, বনানী কফি…"
              className="h-12 w-full rounded-full border border-cream-300 bg-cream px-4 text-sm text-pine outline-none placeholder:text-moss"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-12 items-center justify-center rounded-full bg-pine px-6 text-sm font-medium text-white disabled:opacity-50"
          >
            Search businesses
          </button>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="flex min-w-0 flex-1 items-center gap-2 text-sm text-pine">
            <span className="shrink-0 font-medium">Area</span>
            <select
              value={area}
              onChange={(event) => {
                const nextArea = event.target.value;
                setArea(nextArea);
                setLocation(null);
                void runSearch({ nextArea, coords: null });
              }}
              className="h-11 w-full rounded-full border border-cream-300 bg-cream px-3 text-sm text-pine"
            >
              <option value="">All Dhaka</option>
              {DHAKA_AREAS.map((entry) => (
                <option key={entry.slug} value={entry.slug}>
                  {entry.nameEn}
                </option>
              ))}
            </select>
          </label>

          <label className="flex min-w-0 items-center gap-2 text-sm text-pine">
            <span className="shrink-0 font-medium">Sort</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as SortKey)}
              className="h-11 rounded-full border border-cream-300 bg-cream px-3 text-sm text-pine"
            >
              <option value="trusted">Top Trusted</option>
              <option value="reviewed">Most Reviewed</option>
              {geoActive ? <option value="nearest">Nearest</option> : null}
            </select>
          </label>

          <label className="inline-flex items-center gap-2 text-sm font-medium text-pine">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(event) => setVerifiedOnly(event.target.checked)}
              className="size-4 rounded border-cream-300 text-pine"
            />
            Verified reviews only
          </label>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Category">
          <button
            type="button"
            onClick={() => {
              setCategory("");
              void runSearch({ nextCategory: "" });
            }}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              category === "" ? "bg-pine text-white" : "bg-sage text-pine"
            }`}
          >
            All
          </button>
          {KHUJI_CATEGORIES.map((entry) => (
            <button
              key={entry.slug}
              type="button"
              onClick={() => {
                setCategory(entry.slug);
                void runSearch({ nextCategory: entry.slug });
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                category === entry.slug ? "bg-pine text-white" : "bg-sage text-pine"
              }`}
            >
              {entry.labelEn}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={searchNearMe}
            disabled={loading}
            className="inline-flex h-11 items-center rounded-full border border-pine px-4 text-sm font-medium text-pine disabled:opacity-50"
          >
            Near Me (2 km auto-widening)
          </button>
          <div className="ml-auto inline-flex rounded-full border border-cream-300 p-1" role="group" aria-label="Results view">
            <button
              type="button"
              onClick={() => setView("list")}
              aria-pressed={view === "list"}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                view === "list" ? "bg-pine text-white" : "text-pine"
              }`}
            >
              List
            </button>
            <button
              type="button"
              onClick={() => setView("map")}
              aria-pressed={view === "map"}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                view === "map" ? "bg-pine text-white" : "text-pine"
              }`}
            >
              Map
            </button>
          </div>
        </div>
      </form>

      {radiusUsedMeters !== null && (
        <p className="inline-flex rounded-full bg-lime px-3 py-1 text-xs font-semibold text-pine" role="status">
          Showing results within {formatRadius(radiusUsedMeters)}
          {radiusUsedMeters > 2000 ? " after auto-widening past 2 km" : ""}
        </p>
      )}

      {geoMessage && (
        <p className="rounded-2xl border border-cream-300 bg-sage px-4 py-3 text-sm text-pine" role="status">
          {geoMessage}
        </p>
      )}

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900" role="alert">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => void runSearch()}
            className="rounded-full bg-pine px-4 py-2 text-xs font-semibold text-white"
          >
            Retry search
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Loading businesses">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="h-64 animate-pulse rounded-[14px] bg-sage" />
          ))}
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="rounded-3xl border border-cream-300 bg-white px-6 py-10 text-center">
          <p className="text-sm text-moss">No listings match these filters.</p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 inline-flex h-11 items-center rounded-full bg-pine px-5 text-sm font-medium text-white"
          >
            Clear filters
          </button>
        </div>
      ) : view === "map" ? (
        <div className="space-y-4">
          <DhakaMapView pins={mapPins} />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visibleItems.map((business) => (
              <BusinessCard key={business.id} business={business} />
            ))}
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleItems.map((business) => (
            <BusinessCard key={business.id} business={business} />
          ))}
        </div>
      )}
    </section>
  );
}
