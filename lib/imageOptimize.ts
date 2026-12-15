/**
 * Safely injects Cloudinary CDN auto-format (WebP/AVIF), auto-quality, and
 * retina-safe width limits into `res.cloudinary.com/.../image/upload/...` URLs
 * without mutating stored DB values or altering non-Cloudinary URLs.
 */
export function optimizeCloudinaryUrl(
  url: string | undefined | null,
  maxWidth: number,
  quality: "auto" | "auto:good" | "auto:best" = "auto:good"
): string {
  if (!url) return "";
  const trimmed = url.trim();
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
