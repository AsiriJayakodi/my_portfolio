import { getImageProps } from "next/image";

/** The portfolio's own binary image endpoints (allowed in next.config `images.localPatterns`) */
const LOCAL_OPTIMIZABLE_IMAGE =
  /^\/api\/(?:projects\/[^/?#]+\/image|certifications\/[^/?#]+\/image|profile\/avatar|assets\/[^?#]+$)/;

/**
 * Routes a local image endpoint through the Next.js image optimizer, which resizes
 * it to roughly `maxWidth` pixels and re-encodes it as WebP (multi-MB PNGs -> ~100 KB).
 */
export function optimizeLocalImageUrl(url: string, maxWidth: number): string {
  if (!LOCAL_OPTIMIZABLE_IMAGE.test(url)) return url;
  try {
    // Without `sizes`, getImageProps emits a 1x/2x srcSet and uses the 2x candidate as `src`
    const half = Math.max(16, Math.round(maxWidth / 2));
    const { props } = getImageProps({ src: url, alt: "", width: half, height: half });
    return props.src || url;
  } catch {
    return url;
  }
}

/**
 * Safely injects Cloudinary CDN auto-format (WebP/AVIF), auto-quality, and
 * retina-safe width limits into `res.cloudinary.com/.../image/upload/...` URLs
 * without mutating stored DB values. Local image endpoints are sent through the
 * Next.js image optimizer; any other URL is returned unchanged.
 */
export function optimizeCloudinaryUrl(
  url: string | undefined | null,
  maxWidth: number,
  quality: "auto" | "auto:good" | "auto:best" = "auto:good"
): string {
  if (!url) return "";
  const trimmed = url.trim();
  if (trimmed.startsWith("/api/")) {
    return optimizeLocalImageUrl(trimmed, maxWidth);
  }
  if (!trimmed.includes("res.cloudinary.com/") || !trimmed.includes("/image/upload/")) {
    return trimmed;
  }

  const marker = "/image/upload/";
  const idx = trimmed.indexOf(marker);
  if (idx === -1) return trimmed;

  const before = trimmed.slice(0, idx + marker.length);
  const after = trimmed.slice(idx + marker.length);

  // If the URL already specifies Cloudinary transformation parameters before the version/public_id, leave as-is
  const firstSegment = after.split("/")[0] || "";
  if (
    firstSegment &&
    !firstSegment.startsWith("v") &&
    (firstSegment.includes("_") || firstSegment.includes(","))
  ) {
    return trimmed;
  }

  return `${before}f_auto,q_${quality},w_${maxWidth},c_limit/${after}`;
}
