"use client";

import { useState } from "react";

const FALLBACK = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1000" viewBox="0 0 900 1000"><rect width="900" height="1000" fill="#ece9e2"/><path d="M330 470h240M450 350v240" stroke="#aaa59b" stroke-width="2"/><text x="450" y="790" text-anchor="middle" font-family="Arial,sans-serif" font-size="24" letter-spacing="5" fill="#8d887f">IMAGE INDISPONIBLE</text></svg>`,
)}`;

export function ProductImage({ src, alt, className = "", eager = false }: { src: string; alt: string; className?: string; eager?: boolean }) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const source = failedSource === src ? FALLBACK : src || FALLBACK;
  return (
    // Les URL arbitraires et les fichiers locaux en base64 de l'admin nécessitent une image non optimisée.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={source}
      alt={alt}
      className={className}
      loading={eager ? "eager" : "lazy"}
      onError={() => setFailedSource(src)}
    />
  );
}
