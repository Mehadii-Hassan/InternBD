"use client";

import { LazyMotion, m, domAnimation } from "framer-motion";
import type { ReactNode } from "react";

interface FramerMotionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export default function FramerMotion({ children, className, delay = 0 }: FramerMotionProps) {
  return (
    <LazyMotion features={domAnimation}>
      <m.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut", delay }}
        className={className}
      >
        {children}
      </m.div>
    </LazyMotion>
  );
}
