"use client";

import Image from "next/image";
import { UtensilsCrossed } from "lucide-react";
import { useState } from "react";

interface DishImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function DishImage({
  src,
  alt,
  className = "",
}: DishImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#F58220]/25 via-[#25201D] to-[#3B281E]/40 text-[#F58220] select-none ${className}`}
        aria-label={alt}
      >
        <UtensilsCrossed className="h-7 w-7 opacity-80" />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={800}
      height={600}
      unoptimized
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
