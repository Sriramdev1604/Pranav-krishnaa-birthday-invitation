"use client";

import React from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";

interface CharacterProps {
  type: "krishnan" | "murugar";
  name: string;
  imageSrc: string;
  isSpeaking: boolean;
  currentDialogueText?: string | null;
  hasStarted?: boolean;
  isPaused?: boolean;
  onEntranceComplete?: () => void;
}

export default function Character({
  type,
  name,
  imageSrc,
  isSpeaking,
  currentDialogueText,
  hasStarted = true,
  isPaused = false,
  onEntranceComplete,
}: CharacterProps) {
  // CRITICAL REQUIREMENT: Lord Krishna is strictly on the LEFT, Lord Murugan on the RIGHT
  const isLeft = type === "krishnan";

  return (
    <motion.div
      initial={{
        opacity: 0.45,
        x: isLeft ? -45 : 45,
        scale: 0.94,
      }}
      animate={
        hasStarted
          ? {
              opacity: 1,
              x: 0,
              scale: isSpeaking ? 1.05 : 1,
            }
          : {
              opacity: 0.45,
              x: isLeft ? -45 : 45,
              scale: 0.94,
            }
      }
      transition={{
        opacity: { duration: isPaused ? 0 : 1.6, ease: "easeOut" },
        x: { duration: isPaused ? 0 : 1.8, ease: "easeOut" },
        scale: { duration: isPaused ? 0 : 0.5, ease: "easeInOut" },
      }}
      onAnimationComplete={() => {
        if (hasStarted && onEntranceComplete) {
          onEntranceComplete();
        }
      }}
      className={`character-flank ${
        isLeft ? "character-flank-left" : "character-flank-right"
      } select-none pointer-events-none`}
    >
      {/* Speech Bubble floating directly above this character */}
      <div className={isLeft ? "dialogue-slot-left" : "dialogue-slot-right"}>
        <AnimatePresence>
          {currentDialogueText && (
            <motion.div
              key={currentDialogueText}
              initial={{ opacity: 0, scale: 0.82, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: -10 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="speech-bubble-cloud"
            >
              {currentDialogueText}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Golden Glowing Circular Halo behind character */}
      <div className="character-halo" />
      <div className="character-halo-ring" />

      {/* Floating Character Container (pauses when fullscreen is inactive) */}
      <motion.div
        animate={
          hasStarted && !isPaused
            ? {
                y: isSpeaking ? [0, -6, 0] : [0, -3, 0],
              }
            : { y: 0 }
        }
        transition={
          hasStarted && !isPaused
            ? {
                repeat: Infinity,
                duration: isSpeaking ? 3.5 : 5,
                ease: "easeInOut",
              }
            : { duration: 0.2 }
        }
        className="character-image-box"
        style={{ position: "relative" }}
      >
        <Image
          src={imageSrc}
          alt={name}
          fill
          priority
          sizes="(max-width: 640px) 150px, (max-width: 1024px) 240px, 300px"
          className="object-contain object-bottom drop-shadow-[0_10px_25px_rgba(23,13,41,0.85)]"
        />
      </motion.div>

      {/* Pill Badge strictly matching character name */}
      <motion.div
        animate={{
          scale: isSpeaking ? 1.05 : 1,
          boxShadow: isSpeaking
            ? "0 0 20px rgba(255, 215, 0, 0.6)"
            : "0 0 10px rgba(255, 215, 0, 0.2)",
        }}
        transition={{ duration: 0.4 }}
        className="character-badge"
      >
        <span className="character-badge-dot" />
        <span>{name}</span>
      </motion.div>
    </motion.div>
  );
}
