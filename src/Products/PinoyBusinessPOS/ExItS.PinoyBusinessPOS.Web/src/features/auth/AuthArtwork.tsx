import { useState } from "react";
import band480 from "@/features/auth/art/login-band-480.webp";
import band960 from "@/features/auth/art/login-band-960.webp";
import devices960 from "@/features/auth/art/login-devices-960.webp";
import devices1440 from "@/features/auth/art/login-devices-1440.webp";
import devices2048 from "@/features/auth/art/login-devices-2048.webp";

/** The picture arrives once per visit. Moving between authentication pages finds it already in place. */
let arrived = false;

/**
 * The product on its devices, in front of the Philippines. Decorative: the words beside it say what matters.
 * Without the picture (offline, slow connection) the words stand on the plain ground.
 */
export function AuthArtwork() {
  const [settled] = useState(arrived);
  const [loaded, setLoaded] = useState(arrived);

  return (
    <picture className="auth-art" data-loaded={loaded || undefined} data-settled={settled || undefined} aria-hidden>
      <source
        media="(min-width: 900px) and (min-aspect-ratio: 1/1)"
        srcSet={`${devices960} 960w, ${devices1440} 1440w, ${devices2048} 2048w`}
        sizes="min(100vh, 64vw)"
      />
      <img
        src={band960}
        srcSet={`${band480} 480w, ${band960} 960w`}
        sizes="70vw"
        alt=""
        draggable={false}
        decoding={settled ? "sync" : "async"}
        fetchPriority="high"
        onLoad={() => {
          arrived = true;
          setLoaded(true);
        }}
      />
    </picture>
  );
}
