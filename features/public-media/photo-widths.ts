/** The only widths the photo route produces, so it cannot be used to resize freely. */
export const PUBLIC_PHOTO_WIDTHS = [
  384, 640, 750, 828, 1080, 1200, 1920,
] as const;

export function getPublicPhotoWidth(requested: number) {
  return (
    PUBLIC_PHOTO_WIDTHS.find((width) => width >= requested) ??
    PUBLIC_PHOTO_WIDTHS[PUBLIC_PHOTO_WIDTHS.length - 1]
  );
}
