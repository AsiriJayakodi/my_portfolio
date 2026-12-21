import { revalidatePath } from "next/cache";

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const globalForCache = globalThis as typeof globalThis & {
  __portfolioServerCache?: Map<string, CacheEntry<unknown>>;
};

function getStore(): Map<string, CacheEntry<unknown>> {
  if (!globalForCache.__portfolioServerCache) {
    globalForCache.__portfolioServerCache = new Map();
  }
  return globalForCache.__portfolioServerCache;
}

export function getCached<T>(key: string): T | null {
  const entry = getStore().get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    getStore().delete(key);
    return null;
  }
  return entry.value as T;
}

export function setCached<T>(key: string, value: T, ttlMs: number): void {
  getStore().set(key, {
    value,
    expiresAt: Date.now() + ttlMs,
  });
}

export function invalidateCache(prefix: string): void {
  if (prefix === "ssr:home") {
    // The home page is statically regenerated (ISR); purge it so admin edits show up on the next visit
    try {
      revalidatePath("/");
    } catch {
      // Outside a request scope there is nothing to revalidate
    }
  }
  const store = getStore();
  for (const key of Array.from(store.keys())) {
    if (key === prefix || key.startsWith(prefix)) {
      store.delete(key);
    }
  }
}

export function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  const timeoutPromise = new Promise<T>((resolve) => {
    timer = setTimeout(() => resolve(fallback), ms);
  });
  const safePromise = promise
    .catch(() => fallback)
    .finally(() => {
      if (timer) clearTimeout(timer);
    });
  return Promise.race([safePromise, timeoutPromise]);
}

export interface RawCertDoc {
  _id?: unknown;
  title?: string;
  issuer?: string;
  issueDate?: string;
  expiryDate?: string;
  credentialId?: string;
  credentialUrl?: string;
  imageUrl?: string;
  description?: string;
  skills?: string[];
  displayOrder?: number;
  updatedAt?: Date | string;
}

export const LIGHTWEIGHT_CERT_PIPELINE = [
  { $sort: { displayOrder: 1 as const, createdAt: -1 as const } },
  {
    $project: {
      title: 1,
      issuer: 1,
      issueDate: 1,
      expiryDate: 1,
      credentialId: 1,
      credentialUrl: 1,
      description: 1,
      skills: 1,
      displayOrder: 1,
      updatedAt: 1,
      imageUrl: {
        $cond: [
          {
            $eq: [
              { $substrBytes: [{ $ifNull: ["$imageUrl", ""] }, 0, 11] },
              "data:image/",
            ],
          },
          "data:image/",
          { $ifNull: ["$imageUrl", ""] },
        ],
      },
    },
  },
];

/**
 * Replaces heavy inline base64 data URLs with a fast cacheable binary endpoint URL
 * so SSR HTML and JSON API responses stay lightweight.
 */
export function serializeCertification(doc: RawCertDoc) {
  const id = doc._id ? String(doc._id) : "";
  const rawImg = (doc.imageUrl || "").trim();
  let imageUrl = rawImg;
  if (rawImg.startsWith("data:image/") && id && !id.startsWith("seed-")) {
    const ver = doc.updatedAt ? new Date(doc.updatedAt).getTime() : 1;
    imageUrl = `/api/certifications/${id}/image?v=${Number.isFinite(ver) ? ver : 1}`;
  }
  return {
    _id: id || undefined,
    title: doc.title || "",
    issuer: doc.issuer || "",
    issueDate: doc.issueDate || "",
    expiryDate: doc.expiryDate || "",
    credentialId: doc.credentialId || "",
    credentialUrl: doc.credentialUrl || "",
    imageUrl,
    description: doc.description || "",
    skills: Array.isArray(doc.skills) ? doc.skills : [],
    displayOrder: typeof doc.displayOrder === "number" ? doc.displayOrder : 0,
  };
}

/** Matches the leading bytes of an inline base64 image without returning the whole string */
function inlineImageMarker(field: string) {
  return {
    $cond: [
      {
        $eq: [
          { $substrBytes: [{ $ifNull: [field, ""] }, 0, 11] },
          "data:image/",
        ],
      },
      "data:image/",
      { $ifNull: [field, ""] },
    ],
  };
}

function versionOf(updatedAt: unknown): number {
  const ver = updatedAt ? new Date(updatedAt as string).getTime() : 1;
  return Number.isFinite(ver) ? ver : 1;
}

/**
 * Lists projects without pulling multi-megabyte inline base64 screenshots out of MongoDB.
 * Inline images are swapped for a cacheable binary endpoint URL by `serializeProject`.
 */
export const LIGHTWEIGHT_PROJECT_PIPELINE = [
  { $sort: { createdAt: -1 as const } },
  {
    $project: {
      title: 1,
      description: 1,
      tags: 1,
      githubUrl: 1,
      liveUrl: 1,
      color: 1,
      createdAt: 1,
      updatedAt: 1,
      image: inlineImageMarker("$image"),
    },
  },
];

export function serializeProject<T extends { _id?: unknown; image?: string; updatedAt?: unknown }>(doc: T): T {
  const id = doc._id ? String(doc._id) : "";
  const rawImg = (doc.image || "").trim();
  if (rawImg.startsWith("data:image/") && id) {
    return { ...doc, image: `/api/projects/${id}/image?v=${versionOf(doc.updatedAt)}` };
  }
  return doc;
}

export const PROFILE_AVATAR_ENDPOINT = "/api/profile/avatar";

/** Replaces an inline base64 avatar with a cacheable binary endpoint URL */
export function serializeProfileAvatar<T extends { avatarUrl?: string; updatedAt?: unknown }>(profile: T): T {
  const raw = (profile.avatarUrl || "").trim();
  if (raw.startsWith("data:image/")) {
    return { ...profile, avatarUrl: `${PROFILE_AVATAR_ENDPOINT}?v=${versionOf(profile.updatedAt)}` };
  }
  return profile;
}

/** Decodes a `data:image/...;base64,` URL into raw bytes */
export function decodeImageDataUrl(raw: string): { contentType: string; body: Uint8Array } | null {
  const match = raw.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  return { contentType: match[1], body: new Uint8Array(Buffer.from(match[2], "base64")) };
}

/** Browser + Vercel CDN caching for version-busted image URLs (Vercel's CDN ignores plain max-age) */
export const IMMUTABLE_IMAGE_HEADERS = {
  "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
};
