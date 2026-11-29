import { readFile } from "node:fs/promises";
import path from "node:path";
import { createSeed } from "./data/seed";
import type { DataState, Listing, User } from "./types";

let cachedSeed: DataState | null = null;
const getSeed = () => (cachedSeed ??= createSeed(Date.now()));

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://sewain.hallojanu.me").replace(/\/$/, "");
const API_BASE = (process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || SITE_URL).replace(/\/$/, "");

interface PublicStateResponse {
  ok?: boolean;
  listings?: Listing[];
}

interface PublicUserResponse {
  ok?: boolean;
  user?: User;
  listings?: Listing[];
}

/**
 * Fetches a listing for SSR metadata / OG image generation without requiring a user session.
 * Falls back to bundled seed data if the API is unreachable (e.g. during offline build).
 */
export async function fetchPublicListing(id: string): Promise<Listing | null> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/state`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(3000),
    });
    if (res.ok) {
      const data = (await res.json()) as PublicStateResponse;
      if (data.ok !== false && Array.isArray(data.listings)) {
        const match = data.listings.find((l) => l.id === id || l.slug === id);
        if (match) return match;
      }
    }
  } catch {
    // Fall back to seed data below when API is unreachable.
  }
  return getSeed().listings.find((l) => l.id === id || l.slug === id) ?? null;
}

/**
 * Fetches a public user profile and their active listings for SSR metadata.
 */
export async function fetchPublicUser(id: string): Promise<{ user: User; listings: Listing[] } | null> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/users/${encodeURIComponent(id)}`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(3000),
    });
    if (res.ok) {
      const data = (await res.json()) as PublicUserResponse;
      if (data.ok !== false && data.user) {
        return { user: data.user, listings: data.listings ?? [] };
      }
    }
  } catch {
    // Fall back to seed data below when API is unreachable.
  }
  const seed = getSeed();
  const user = seed.users.find((u) => u.id === id);
  if (!user) return null;
  return {
    user,
    listings: seed.listings.filter((l) => l.ownerId === user.id && l.status === "aktif"),
  };
}

/**
 * Reads a listing photo as a Buffer from `public/` (for bundled `/img/...`) or from the API/remote URL.
 */
export async function readListingPhotoBuffer(src: string): Promise<Buffer | null> {
  if (!src) return null;
  if (src.startsWith("/img/")) {
    const publicDir = path.resolve(process.cwd(), "public");
    const target = path.resolve(publicDir, src.slice(1));
    if (!target.startsWith(`${publicDir}${path.sep}`)) return null;
    try {
      return await readFile(target);
    } catch {
      return null;
    }
  }

  const url = src.startsWith("/api/") ? `${API_BASE}${src}` : src;
  if (!url.startsWith("http://") && !url.startsWith("https://")) return null;
  try {
    const res = await fetch(url, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    return Buffer.from(await res.arrayBuffer());
  } catch {
    return null;
  }
}
