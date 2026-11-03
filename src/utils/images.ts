/** Builds an Unsplash image URL from a photo id. */
export function unsplash(photoId: string, width: number, quality = 80): string {
  return `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=${width}&q=${quality}`;
}

export const FALLBACK_PRODUCT_IMAGE = unsplash("photo-1608270586620-248524c67de9", 300);
