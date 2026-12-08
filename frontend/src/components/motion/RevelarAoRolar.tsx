"use client";

import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";
import Box, { type BoxProps } from "@mui/material/Box";
import { emphasizedEasing } from "@/theme/tokensDeDesign";

type RevealDirection = "up" | "left" | "right" | "scale";

interface RevelarAoRolarProps extends Omit<BoxProps, "component"> {
  children: ReactNode;
  delayInMilliseconds?: number;
  direction?: RevealDirection;
  component?: ElementType;
}

const hiddenTransformByDirection: Record<RevealDirection, string> = {
  up: "translateY(28px)",
  left: "translateX(-28px)",
  right: "translateX(28px)",
  scale: "scale(.96)",
};

export function RevelarAoRolar({
  children,
  delayInMilliseconds = 0,
  direction = "up",
  component = "div",
  sx,
  ...boxProps
}: RevelarAoRolarProps) {
  const elementRef = useRef<HTMLElement | null>(null);
  const [hasBeenRevealed, setHasBeenRevealed] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      setHasBeenRevealed(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasBeenRevealed(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Box
      ref={elementRef}
      component={component}
      data-revealed={hasBeenRevealed ? "true" : "false"}
      sx={[
        {
          opacity: 0,
          transform: hiddenTransformByDirection[direction],
          transition: `opacity .7s ${emphasizedEasing}, transform .8s ${emphasizedEasing}`,
          transitionDelay: `${delayInMilliseconds}ms`,
          willChange: "opacity, transform",
          "&[data-revealed='true']": { opacity: 1, transform: "none" },
          "@media (prefers-reduced-motion: reduce)": { opacity: 1, transform: "none", transition: "none" },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...boxProps}
    >
      {children}
    </Box>
  );
}
