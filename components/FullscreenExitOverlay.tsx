"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useFullscreenExperience } from "./FullscreenExperienceProvider";

export default function FullscreenExitOverlay() {
  const {
    showExitOverlay,
    enterFullscreen,
    fullscreenError,
    experienceState,
  } = useFullscreenExperience();

  const isEntering = experienceState === "entering-fullscreen";

  const handleInteraction = () => {
    if (isEntering) return;
    void enterFullscreen();
  };

  return (
    <AnimatePresence>
      {showExitOverlay && (
        <motion.div
          key="fullscreen-exit-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          onClick={handleInteraction}
          role="button"
          tabIndex={0}
          aria-label="Return to fullscreen to continue the birthday invitation"
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleInteraction();
            }
          }}
          className="fullscreen-gate-overlay"
        >
          {/* Soft purple glow */}
          <div className="fullscreen-gate-glow" aria-hidden="true" />

          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="fullscreen-gate-card"
          >
            <div className="fullscreen-gate-ornament" aria-hidden="true">
              <span className="fullscreen-gate-line-l" />
              <span className="fullscreen-gate-star">✦</span>
              <span className="fullscreen-gate-line-r" />
            </div>

            <h2 className="fullscreen-gate-title">Oops! You went outside!</h2>

            <p className="fullscreen-gate-subtitle fullscreen-gate-subtitle-accent">
              No problem! Your special invitation is waiting for you.
            </p>

            <motion.div
              animate={{
                boxShadow: [
                  "0 0 18px rgba(255, 215, 0, 0.28), 0 0 36px rgba(84, 40, 121, 0.45)",
                  "0 0 28px rgba(255, 215, 0, 0.62), 0 0 54px rgba(84, 40, 121, 0.7)",
                  "0 0 18px rgba(255, 215, 0, 0.28), 0 0 36px rgba(84, 40, 121, 0.45)",
                ],
                scale: [1, 1.02, 1],
              }}
              transition={{
                duration: 2.6,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="fullscreen-gate-prompt-pill"
            >
              <span className="fullscreen-gate-prompt-text">
                {isEntering
                  ? "RETURNING TO FULLSCREEN..."
                  : "CLICK ANYWHERE TO RETURN TO FULLSCREEN"}
              </span>
            </motion.div>

            {fullscreenError && (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="fullscreen-gate-retry"
              >
                Fullscreen couldn&apos;t be activated. Please tap again to
                continue.
              </motion.p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
