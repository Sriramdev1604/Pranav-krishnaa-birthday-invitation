"use client";

import React from "react";
import { motion } from "framer-motion";

interface SpeechBubbleProps {
  speaker: "krishnan" | "murugar";
  text: string;
}

export default function SpeechBubble({ speaker, text }: SpeechBubbleProps) {
  const isLeft = speaker === "krishnan";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.82, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.88, y: -10 }}
      transition={{
        duration: 0.45,
        ease: "easeOut",
      }}
      className={`relative z-30 max-w-[280px] sm:max-w-xs md:max-w-sm px-5 py-4 rounded-3xl shadow-2xl backdrop-blur-sm
        bg-[#FFF8EF] text-[#38234A] border border-[#E9D9FF]/80 select-none
        ${isLeft ? "speech-bubble-tail-left ml-2" : "speech-bubble-tail-right mr-2"}
      `}
      style={{
        boxShadow:
          "0 15px 35px -5px rgba(23, 13, 41, 0.5), 0 0 20px rgba(255, 215, 0, 0.3)",
      }}
    >
      {/* Cloud-like top decorative subtle puffs */}
      <div className="absolute -top-1.5 left-6 w-5 h-3 bg-[#FFF8EF] rounded-full pointer-events-none" />
      <div className="absolute -top-2 right-10 w-6 h-3.5 bg-[#FFF8EF] rounded-full pointer-events-none" />

      {/* Speaker Name Tag */}
      <div className="text-[10px] tracking-widest font-semibold uppercase mb-1 text-[#542879]/80 flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-[#FFD700] inline-block animate-pulse" />
        {isLeft ? "Lord Krishnan" : "Lord Murugar"}
      </div>

      {/* Bubble text */}
      <p className="text-base sm:text-lg md:text-xl font-bold tracking-tight text-[#38234A] leading-snug">
        {text}
      </p>
    </motion.div>
  );
}
