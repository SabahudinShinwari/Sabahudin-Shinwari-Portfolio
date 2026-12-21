"use client";

import { useEffect } from "react";

/**
 * Lets each part of the home page come in as the visitor scrolls to it.
 * Nothing is hidden until this runs, so the page stays readable without JavaScript,
 * and nothing moves for visitors who ask their device for less motion.
 */
export function Reveal() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const root = document.documentElement;
    const parts = [...document.querySelectorAll<HTMLElement>("[data-reveal]")];
    const watch = new IntersectionObserver(
      (seen) => {
        for (const s of seen) {
          if (!s.isIntersecting) continue;
          s.target.classList.add("shown");
          watch.unobserve(s.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    root.classList.add("reveal-on");
    parts.forEach((p) => watch.observe(p));
    // A link such as #certificates jumps straight there: show that part at once.
    const jump = () => document.getElementById(location.hash.slice(1))?.querySelectorAll("[data-reveal]").forEach((p) => p.classList.add("shown"));
    jump();
    addEventListener("hashchange", jump);
    return () => {
      watch.disconnect();
      removeEventListener("hashchange", jump);
      root.classList.remove("reveal-on");
    };
  }, []);
  return null;
}
