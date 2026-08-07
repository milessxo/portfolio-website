"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type ScrollSectionProps = {
  id: string;
  index: string;
  className?: string;
  side: "left" | "right";
  labelledBy: string;
  children: React.ReactNode;
};

export function ScrollSection({ id, index, className = "", side, labelledBy, children }: ScrollSectionProps) {
  const section = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start end", "end start"],
  });
  const direction = side === "left" ? -1 : 1;
  const x = useTransform(scrollYProgress, [0, 0.36, 0.46, 0.66, 0.76, 1], reduced ? [0, 0, 0, 0, 0, 0] : [direction * 210, direction * 210, 0, 0, direction * -210, direction * -210]);
  const opacity = useTransform(scrollYProgress, [0, 0.36, 0.46, 0.66, 0.76, 1], reduced ? [1, 1, 1, 1, 1, 1] : [0, 0, 1, 1, 0, 0]);
  const headingY = useTransform(scrollYProgress, [0.36, 0.46, 0.66, 0.76], reduced ? [0, 0, 0, 0] : [72, 0, 0, -52]);
  const sceneX = useTransform(scrollYProgress, [0, 0.18, 0.38, 0.64, 0.82, 1], reduced ? [0, 0, 0, 0, 0, 0] : [direction * -360, direction * -210, 0, 0, direction * 280, direction * 430]);
  const sceneY = useTransform(scrollYProgress, [0, 0.18, 0.38, 0.64, 0.82, 1], reduced ? [0, 0, 0, 0, 0, 0] : [220, 120, 0, 0, -170, -280]);
  const sceneScale = useTransform(scrollYProgress, [0, 0.18, 0.38, 0.64, 0.82, 1], reduced ? [1, 1, 1, 1, 1, 1] : [0.42, 0.62, 1, 1, 1.55, 1.9]);
  const sceneRotate = useTransform(scrollYProgress, [0, 0.38, 0.64, 1], reduced ? [0, 0, 0, 0] : [direction * -22, 0, 0, direction * 24]);
  const sceneOpacity = useTransform(scrollYProgress, [0, 0.18, 0.38, 0.64, 0.86, 1], reduced ? [0.5, 0.5, 0.5, 0.5, 0.5, 0.5] : [0, 0.2, 0.56, 0.56, 0.18, 0]);

  return (
    <section ref={section} id={id} className={`scroll-stage scroll-stage--${side} ${className}`} aria-labelledby={labelledBy}>
      <motion.div className="scroll-scene" aria-hidden="true" style={{ x: sceneX, y: sceneY, scale: sceneScale, rotate: sceneRotate, opacity: sceneOpacity }}>
        <span>{index}</span>
        <i />
        <i />
        <i />
      </motion.div>
      <motion.div className="scroll-panel" style={{ x, opacity }}>
        <motion.div className="scroll-panel__content" style={{ y: headingY }}>
          {children}
        </motion.div>
      </motion.div>
    </section>
  );
}
