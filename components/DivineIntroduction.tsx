"use client";

import React from "react";
import { motion } from "framer-motion";
import ConversationSequence from "./ConversationSequence";
import FloatingParticles from "./FloatingParticles";
import { useFullscreenExperience } from "./FullscreenExperienceProvider";

interface DivineIntroductionProps {
  onVideoFinished: () => void;
}

export default function DivineIntroduction({
  onVideoFinished,
}: DivineIntroductionProps) {
  const { hasStarted, isPaused } = useFullscreenExperience();

  return (
    <section className="divine-screen">
      <FloatingParticles count={28} isPaused={isPaused} />

      {/* Top Header: DIVINE CELEBRATION */}
      <header className="divine-header">
        <motion.div
          initial={{ opacity: 0.4, y: -15 }}
          animate={
            hasStarted ? { opacity: 1, y: 0 } : { opacity: 0.4, y: -15 }
          }
          transition={{ duration: isPaused ? 0 : 1.2, ease: "easeOut" }}
          className="divine-title-row"
        >
          <div className="divine-divider-line" />
          <h1 className="divine-main-title">DIVINE CELEBRATION</h1>
          <div className="divine-divider-line-right" />
        </motion.div>
        <motion.p
          initial={{ opacity: 0.3 }}
          animate={hasStarted ? { opacity: 1 } : { opacity: 0.3 }}
          transition={{
            delay: hasStarted && !isPaused ? 0.4 : 0,
            duration: isPaused ? 0 : 1,
          }}
          className="divine-subtitle"
        >
          AN AUSPICIOUS GATHERING OF BLESSINGS
        </motion.p>
      </header>

      {/* 3-Part Horizontal Composition: Krishna, Center Video, Murugan */}
      <ConversationSequence onVideoFinished={onVideoFinished} />

      {/* Spacer for bottom balance */}
      <div style={{ height: "1rem" }} />
    </section>
  );
}
