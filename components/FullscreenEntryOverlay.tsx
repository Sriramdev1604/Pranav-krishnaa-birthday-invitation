"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useFullscreenExperience } from "./FullscreenExperienceProvider";

export default function FullscreenEntryOverlay() {
  const {
    showEntryOverlay,
    enterFullscreen,
    fullscreenError,
    isFullscreenSupported,
    experienceState,
  } = useFullscreenExperience();

  const isEntering = experienceState === "entering-fullscreen";

  const handleInteraction = () => {
    if (!isFullscreenSupported || isEntering) return;
    // Unlock Web Speech API inside the direct user tap gesture
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        const unlockUtterance = new SpeechSynthesisUtterance("");
        unlockUtterance.volume = 0;
        window.speechSynthesis.speak(unlockUtterance);
      } catch {
        // Ignore if browser restricts empty utterance
      }
    }
    void enterFullscreen();
  };

  return (
    <AnimatePresence>
      {showEntryOverlay && (
        <motion.div
          key="fullscreen-entry-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          onClick={handleInteraction}
          role="button"
          tabIndex={0}
          aria-label="Enter fullscreen to begin the birthday invitation"
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleInteraction();
            }
          }}
          className="fullscreen-gate-overlay"
        >
          {/* Ambient soft purple & golden glow */}
          <div className="fullscreen-gate-glow" aria-hidden="true" />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            className="fullscreen-gate-card"
          >
            {/* Ornamental top divider */}
            <div className="fullscreen-gate-ornament" aria-hidden="true">
              <span className="fullscreen-gate-line-l" />
              <span className="fullscreen-gate-star">✦</span>
              <span className="fullscreen-gate-line-r" />
            </div>

            <h2 className="fullscreen-gate-title">
              A Magical Invitation Awaits You
            </h2>

            <p className="fullscreen-gate-subtitle">
              To experience this special celebration, enter fullscreen.
            </p>

            {isFullscreenSupported ? (
              <>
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
                      ? "ENTERING FULLSCREEN..."
                      : "TAP ANYWHERE TO ENTER FULLSCREEN"}
                  </span>
                </motion.div>

                <p className="fullscreen-gate-desktop-hint">
                  Click anywhere to begin
                </p>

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
              </>
            ) : (
              <div className="fullscreen-gate-unsupported">
                <p>
                  This browser has limited Fullscreen API support, which is
                  required for this cinematic invitation.
                </p>
                <p className="fullscreen-gate-unsupported-sub">
                  Please open this link in Google Chrome, Microsoft Edge, or a
                  supported desktop/Android browser to experience the
                  celebration.
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
