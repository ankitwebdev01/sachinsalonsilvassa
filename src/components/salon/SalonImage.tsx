import { useEffect, useState, type ImgHTMLAttributes } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

type SalonImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src?: string;
  fallbackSrc?: string;
};

export function SalonImage({ src, fallbackSrc, alt, className, onError, ...props }: SalonImageProps) {
  const [failedSource, setFailedSource] = useState<string | null>(null);

  useEffect(() => setFailedSource(null), [src, fallbackSrc]);

  const currentSource = src && failedSource !== src
    ? src
    : fallbackSrc && failedSource !== fallbackSrc
      ? fallbackSrc
      : "";

  if (!currentSource) {
    return (
      <span
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        className={cn("grid place-items-center bg-secondary text-muted-foreground", className)}
      >
        <ImageOff className="h-8 w-8" aria-hidden="true" />
      </span>
    );
  }

  return (
    <img
      {...props}
      src={currentSource}
      alt={alt}
      className={className}
      onError={(event) => {
        onError?.(event);
        setFailedSource(currentSource);
      }}
    />
  );
}