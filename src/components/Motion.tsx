"use client";
import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";

/** React owns the lifecycle; no template scripts or jQuery are loaded. */
export function Motion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger, ScrollSmoother);
    const media = gsap.matchMedia();
    const context = gsap.context(() => {
      media.add(
        {
          desktop: "(min-width: 1025px)",
          tablet: "(min-width: 768px) and (max-width: 1024px)",
        },
        (match) => {
          if (!match.conditions?.desktop && !match.conditions?.tablet) return;
          const smoother = ScrollSmoother.create({
            wrapper: "#smooth-wrapper",
            content: "#smooth-content",
            smooth: 1.5,
            effects: Boolean(match.conditions?.desktop),
            smoothTouch: 0.1,
            ignoreMobileResize: true,
          });
          return () => smoother.kill();
        },
      );
      document
        .querySelectorAll<HTMLElement>(".fade-anim")
        .forEach((element) => {
          const direction = element.dataset.direction || "bottom";
          const distance = Number(element.dataset.offset || 50);
          gsap.from(element, {
            opacity: 0,
            x:
              direction === "left"
                ? -distance
                : direction === "right"
                  ? distance
                  : 0,
            y:
              direction === "top"
                ? -distance
                : direction === "bottom"
                  ? distance
                  : 0,
            duration: Number(element.dataset.duration || 1.15),
            delay: Number(element.dataset.delay || 0.15),
            ease: "power2.out",
            scrollTrigger: element.closest(".hero-area-3")
              ? undefined
              : { trigger: element, start: "top 85%", once: true },
            clearProps: "opacity,transform",
          });
        });
    });
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => {
      media.revert();
      context.revert();
    };
  }, []);
  return null;
}
