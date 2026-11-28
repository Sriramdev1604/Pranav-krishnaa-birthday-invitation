"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Character from "./Character";
import BabyVideoReveal from "./BabyVideoReveal";
import { useFullscreenExperience } from "./FullscreenExperienceProvider";

export type ConversationStep =
  | "entrance"
  | "dialogue_1"
  | "pause_1"
  | "dialogue_2"
  | "pause_2"
  | "dialogue_3"
  | "pause_3"
  | "dialogue_4"
  | "video_reveal";

const STEP_SEQUENCE: { step: ConversationStep; durationMs: number }[] = [
  { step: "entrance", durationMs: 2400 },
  { step: "dialogue_1", durationMs: 3400 },
  { step: "pause_1", durationMs: 600 },
  { step: "dialogue_2", durationMs: 2400 },
  { step: "pause_2", durationMs: 600 },
  { step: "dialogue_3", durationMs: 3000 },
  { step: "pause_3", durationMs: 600 },
  { step: "dialogue_4", durationMs: 4200 },
  { step: "video_reveal", durationMs: 0 },
];

interface ConversationSequenceProps {
  onVideoFinished: () => void;
}

export default function ConversationSequence({
  onVideoFinished,
}: ConversationSequenceProps) {
  const { hasStarted, isPaused, currentStage, setStage } =
    useFullscreenExperience();

  const [stepIndex, setStepIndex] = useState(0);
  const remainingMsRef = useRef<number>(STEP_SEQUENCE[0].durationMs);
  const stepStartedAtRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentStep = STEP_SEQUENCE[stepIndex].step;

  // Pause-aware timeline scheduler: never runs before fullscreen,
  // freezes remaining time on fullscreen exit, and resumes without repeating.
  useEffect(() => {
    const clearActiveTimer = () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    // Terminal step reached
    if (currentStep === "video_reveal") {
      clearActiveTimer();
      return;
    }

    // Do not start or advance while waiting for fullscreen or paused
    if (!hasStarted || isPaused) {
      clearActiveTimer();
      if (stepStartedAtRef.current !== null) {
        const elapsed = Date.now() - stepStartedAtRef.current;
        remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed);
        stepStartedAtRef.current = null;
      }
      return;
    }

    // Schedule advancement for the remaining duration of the current step
    stepStartedAtRef.current = Date.now();
    const delay = remainingMsRef.current;

    timerRef.current = setTimeout(() => {
      stepStartedAtRef.current = null;
      const nextIndex = Math.min(stepIndex + 1, STEP_SEQUENCE.length - 1);
      remainingMsRef.current = STEP_SEQUENCE[nextIndex].durationMs;
      setStepIndex(nextIndex);

      if (
        STEP_SEQUENCE[nextIndex].step === "video_reveal" &&
        currentStage === "playing-conversation"
      ) {
        setStage("playing-video");
      }
    }, delay);

    return () => {
      clearActiveTimer();
      if (stepStartedAtRef.current !== null) {
        const elapsed = Date.now() - stepStartedAtRef.current;
        remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed);
        stepStartedAtRef.current = null;
      }
    };
  }, [hasStarted, isPaused, stepIndex, currentStep, currentStage, setStage]);

  const isKrishnaSpeaking =
    hasStarted &&
    !isPaused &&
    (currentStep === "dialogue_1" || currentStep === "dialogue_3");
  const isMuruganSpeaking =
    hasStarted &&
    !isPaused &&
    (currentStep === "dialogue_2" || currentStep === "dialogue_4");
  const isVideoRevealed = currentStep === "video_reveal";

  const krishnaDialogueText =
    currentStep === "dialogue_1"
      ? "Do you know who's birthday is coming?"
      : currentStep === "dialogue_3"
      ? "Pranav Krishnaa!"
      : null;

  const muruganDialogueText =
    currentStep === "dialogue_2"
      ? "Who?"
      : currentStep === "dialogue_4"
      ? "But who is Pranav Krishnaa?"
      : null;

  return (
    <div className="stage-container">
      {/* LEFT: Lord Krishna (strictly on LEFT, moves inward to center-left) */}
      <Character
        type="krishnan"
        name="LORD KRISHNA"
        imageSrc="/krishnan.png"
        isSpeaking={isKrishnaSpeaking}
        currentDialogueText={krishnaDialogueText}
        hasStarted={hasStarted}
        isPaused={isPaused}
      />

      {/* CENTER: Cinematic Baby Video Reveal */}
      <div className="center-stage">
        <AnimatePresence mode="wait">
          {isVideoRevealed ? (
            <motion.div
              key="center-video"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: isPaused ? 0 : 1, ease: "easeOut" }}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <BabyVideoReveal onVideoEnded={onVideoFinished} />
            </motion.div>
          ) : (
            <motion.div
              key="center-placeholder"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              style={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "1rem",
              }}
            >
              {/* Subtle divine golden glow orb while deities converse */}
              <div
                style={{
                  width: "10rem",
                  height: "10rem",
                  borderRadius: "50%",
                  background:
                    "radial-gradient(circle, rgba(255, 215, 0, 0.15) 0%, rgba(84, 40, 121, 0.25) 50%, transparent 70%)",
                  filter: "blur(20px)",
                  pointerEvents: "none",
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* RIGHT: Lord Murugan (strictly on RIGHT, moves inward to center-right) */}
      <Character
        type="murugar"
        name="LORD MURUGAN"
        imageSrc="/murugar.png"
        isSpeaking={isMuruganSpeaking}
        currentDialogueText={muruganDialogueText}
        hasStarted={hasStarted}
        isPaused={isPaused}
      />
    </div>
  );
}
