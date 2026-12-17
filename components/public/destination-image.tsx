"use client";

import Image from "next/image";

import { getPublicPhotoWidth } from "@/features/public-media/photo-widths";

type DestinationImageProps = Readonly<{
  src: string | null;
  alt: string;
  sizes: string;
  highPriority?: boolean;
  className?: string;
}>;

export function DestinationImage({
  src,
  alt,
  sizes,
  highPriority = false,
  className = "",
}: DestinationImageProps) {
  return (
    <div className={`relative overflow-hidden bg-muted ${className}`}>
      {src ? (
        <Image
          // Sized by the photo route; the Next.js optimizer would cache longer
          // than a photo may stay public.
          loader={({ src: path, width }) =>
            `${path}?w=${getPublicPhotoWidth(width)}`
          }
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          loading={highPriority ? "eager" : "lazy"}
          fetchPriority={highPriority ? "high" : "auto"}
          className="object-cover"
        />
      ) : (
        <div
          className="absolute inset-0 flex items-center justify-center px-5 text-center"
          aria-hidden="true"
        >
          <span className="font-heading text-lg text-muted-foreground">
            Karang Bajo Explore
          </span>
        </div>
      )}
    </div>
  );
}
