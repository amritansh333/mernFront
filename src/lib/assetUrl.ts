const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

export function resolveApiAssetUrl(value?: unknown) {
  if (typeof value !== "string") return "";

  const url = value.trim();
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  if (/^(javascript|data|vbscript):/i.test(url)) return "";

  const baseUrl = String(API_BASE_URL).replace(/\/$/, "");
  const path = url.startsWith("/") ? url : `/${url}`;

  return `${baseUrl}${path}`;
}

export interface ApiImageObject {
  id: string;
  url: string;
  order: number;
}

export function getOrderedApiImages(
  entity:
    | { images?: ApiImageObject[]; primaryImageId?: string | null }
    | null
    | undefined,
): ApiImageObject[] {
  const images = Array.isArray(entity?.images) ? [...entity.images] : [];
  const ordered = images.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  if (!entity?.primaryImageId) return ordered;
  const primaryIndex = ordered.findIndex(
    (image) => image.id === entity.primaryImageId,
  );
  if (primaryIndex <= 0) return ordered;
  return [
    ordered[primaryIndex],
    ...ordered.slice(0, primaryIndex),
    ...ordered.slice(primaryIndex + 1),
  ];
}
