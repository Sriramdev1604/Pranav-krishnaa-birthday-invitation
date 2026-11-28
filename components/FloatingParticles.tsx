"use client";

import React, { useMemo } from "react";
import { motion } from "framer-motion";

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
}

export default function FloatingParticles({
  count = 35,
  isPaused = false,
}: {
  count?: number;
  isPaused?: boolean;
}) {
  // Deterministic particle generation to avoid hydration mismatch
  const particles: Particle[] = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: (i * 37) % 100,
      y: (i * 53) % 100,
      size: (i % 3) + 2, // 2px to 4px
      duration: 4 + (i % 5) * 1.5,
      delay: (i % 7) * 0.6,
      opacity: 0.25 + (i % 4) * 0.18,
    }));
  }, [count]);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        overflow: "hidden",
        zIndex: 0,
      }}
      aria-hidden="true"
    >
      {/* Ambient background divine light spots */}
      <div
        style={{
          position: "absolute",
          top: "25%",
          left: "20%",
          width: "20rem",
          height: "20rem",
          borderRadius: "9999px",
          backgroundColor: "rgba(84, 40, 121, 0.2)",
          filter: "blur(64px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "33%",
          right: "20%",
          width: "22rem",
          height: "22rem",
          borderRadius: "9999px",
          backgroundColor: "rgba(255, 215, 0, 0.08)",
          filter: "blur(64px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "15%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "24rem",
          height: "24rem",
          borderRadius: "9999px",
          backgroundColor: "rgba(84, 40, 121, 0.25)",
          filter: "blur(64px)",
        }}
      />

      {/* Floating golden spark particles */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          style={{
            position: "absolute",
            borderRadius: "9999px",
            backgroundColor: "#FFD700",
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            boxShadow: `0 0 ${p.size * 2}px #FFD700`,
          }}
          animate={
            isPaused
              ? { y: 0, opacity: p.opacity * 0.5, scale: 1 }
              : {
                  y: [0, -35, 0],
                  opacity: [p.opacity * 0.5, p.opacity, p.opacity * 0.5],
                  scale: [1, 1.3, 1],
                }
          }
          transition={
            isPaused
              ? { duration: 0.2 }
              : {
                  duration: p.duration,
                  delay: p.delay,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
          }
        />
      ))}
    </div>
  );
}
