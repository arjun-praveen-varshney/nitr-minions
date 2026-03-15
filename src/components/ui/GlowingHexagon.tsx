"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const GlowingHexagon = ({
  className = "",
  delay = 0,
  size = 120,
}: {
  className?: string;
  delay?: number;
  size?: number;
}) => {
  return (
    <motion.div
      className={cn("flex items-center justify-center", className)}
      style={{ width: size, height: size }}
      animate={{
        y: [0, -15, 0],
        rotate: [0, 5, -5, 0],
      }}
      transition={{
        duration: 5,
        repeat: Infinity,
        ease: "easeInOut",
        delay: delay,
      }}
    >
      {/* 3D Hexagon SVG representation mimicking the attachment */}
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[0_0_15px_rgba(107,65,191,0.6)]"
      >
        <defs>
          <linearGradient id="hexGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#77e4e1" />
            <stop offset="50%" stopColor="#67b2e8" />
            <stop offset="100%" stopColor="#a35be1" />
          </linearGradient>
          <linearGradient id="innerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#55d4d1" />
            <stop offset="50%" stopColor="#4a9cd4" />
            <stop offset="100%" stopColor="#8d42cf" />
          </linearGradient>
        </defs>

        {/* Outer Hexagon (Back edge for 3D effect) */}
        <polygon
          points="50,2 95,25 95,75 50,98 5,75 5,25"
          fill="url(#innerGrad)"
          stroke="#4a9cd4"
          strokeWidth="0.5"
          opacity="0.8"
          transform="translate(2, 2)"
        />

        {/* Main Front Hexagon */}
        <polygon
          points="50,2 95,25 95,75 50,98 5,75 5,25"
          fill="url(#hexGrad)"
        />

        {/* Inner Cutout (Hole) */}
        <polygon
          points="50,18 80,35 80,65 50,82 20,65 20,35"
          fill="#13112c" /* Match dark bg roughly, or use transparent trick if blending */
        />
        
        {/* Inner Edge Highlighting for 3D Depth */}
        <polygon
          points="50,18 80,35 80,65 50,82 20,65 20,35"
          fill="none"
          stroke="url(#innerGrad)"
          strokeWidth="4"
        />
      </svg>
    </motion.div>
  );
};
