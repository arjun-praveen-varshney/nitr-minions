"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const Hexagon3D = ({
  className = "",
  delay = 0,
  size = 200,
  primaryColor = "#77e4e1",
  secondaryColor = "#a35be1",
  opacity = 1,
}: {
  className?: string;
  delay?: number;
  size?: number;
  primaryColor?: string;
  secondaryColor?: string;
  opacity?: number;
}) => {
  return (
    <motion.div
      className={cn("relative flex items-center justify-center pointer-events-none", className)}
      style={{ width: size, height: size, opacity }}
      initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
      animate={{
        opacity: opacity,
        scale: 1,
        rotate: 0,
        y: [0, -20, 0],
      }}
      transition={{
        y: { duration: 6, repeat: Infinity, ease: "easeInOut", delay },
        opacity: { duration: 1, delay: delay * 0.5 },
        scale: { duration: 1, delay: delay * 0.5 },
        rotate: { duration: 1, delay: delay * 0.5 },
      }}
    >
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full filter drop-shadow-[0_20px_50px_rgba(0,0,0,0.3)]"
      >
        <defs>
          <linearGradient id={`grad-${delay}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={primaryColor} />
            <stop offset="100%" stopColor={secondaryColor} />
          </linearGradient>
          {/* Inner shadow/bevel effect */}
          <filter id={`bevel-${delay}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="3" result="blur" />
            <feOffset in="blur" dx="2" dy="2" result="offsetBlur" />
            <feComposite in="SourceGraphic" in2="offsetBlur" operator="out" result="bevel" />
          </filter>
        </defs>

        {/* Back Depth Layer (Simulates the 3D 'thickness') */}
        <path
          d="M60 5 L110 32.5 V87.5 L60 115 L10 87.5 V32.5 Z"
          fill={secondaryColor}
          opacity="0.6"
          transform="translate(4, 6)"
        />

        {/* Main Body with Gradient */}
        <path
          d="M60 5 L110 32.5 V87.5 L60 115 L10 87.5 V32.5 Z"
          fill={`url(#grad-${delay})`}
        />

        {/* Inner Cutout (The 'Hole') */}
        <path
          d="M60 25 L95 44 V76 L60 95 L25 76 V44 Z"
          fill="#0a0f1a"
          className="mix-blend-multiply"
        />

        {/* Highlighting the Beveled Front Rim */}
        <path
          d="M60 5 L110 32.5 V87.5 L60 115 L10 87.5 V32.5 L60 5
             M60 25 L25 44 V76 L60 95 L95 76 V44 L60 25"
          fill="rgba(255,255,255,0.15)"
          fillRule="evenodd"
        />

        {/* Reflection Highlight on Top Edge */}
        <path
          d="M10 32.5 L60 5 L110 32.5 L105 35 L60 10 L15 35 Z"
          fill="white"
          opacity="0.3"
        />
      </svg>
    </motion.div>
  );
};
