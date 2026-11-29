import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

export default function ObservatoryBackdrop() {
  const containerRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.to(".obs-ring-slow", {
        rotation: 360,
        transformOrigin: "50% 50%",
        duration: 120,
        repeat: -1,
        ease: "none",
      });
      gsap.to(".obs-ring-rev", {
        rotation: -360,
        transformOrigin: "50% 50%",
        duration: 90,
        repeat: -1,
        ease: "none",
      });
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
    >
      {/* Top-Right Orbital Observatory Ring */}
      <svg
        className="absolute -top-48 -right-48 w-[640px] h-[640px] opacity-[0.14]"
        viewBox="0 0 400 400"
        fill="none"
      >
        <g className="obs-ring-slow">
          <circle cx="200" cy="200" r="175" stroke="#252834" strokeWidth="1" strokeDasharray="4 8" />
          <circle cx="200" cy="25" r="3" fill="#F5B544" />
        </g>
        <g className="obs-ring-rev">
          <circle cx="200" cy="200" r="130" stroke="#252834" strokeWidth="1" />
          <circle cx="330" cy="200" r="2.5" fill="#8B7CFF" />
        </g>
        <circle cx="200" cy="200" r="85" stroke="#252834" strokeWidth="0.75" strokeDasharray="2 6" />
      </svg>

      {/* Subtle Corner Coordinates */}
      <div className="hidden xl:block absolute bottom-4 right-6 font-mono text-[10px] tracking-[0.2em] text-[#9295A3]/40 select-none">
        AFTERHOURS // OBS-01 · 28°36&apos;N 77°12&apos;E
      </div>
    </div>
  );
}
