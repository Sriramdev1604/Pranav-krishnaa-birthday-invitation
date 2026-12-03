"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import Character from "./Character";
import BabyVideoReveal from "./BabyVideoReveal";
import { Volume2Icon, VolumeXIcon } from "./Icons";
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

interface StepConfig {
  step: ConversationStep;
  durationMs: number;
  speaker?: "krishnan" | "murugar";
  text?: string;
}

const STEP_SEQUENCE: StepConfig[] = [
  { step: "entrance", durationMs: 2400 },
  {
    step: "dialogue_1",
    durationMs: 3400,
    speaker: "krishnan",
    text: "Do you know who's birthday is coming?",
  },
  { step: "pause_1", durationMs: 600 },
  {
    step: "dialogue_2",
    durationMs: 2400,
    speaker: "murugar",
    text: "Who?",
  },
  { step: "pause_2", durationMs: 600 },
  {
    step: "dialogue_3",
    durationMs: 3000,
    speaker: "krishnan",
    text: "Pranav Krishnaa!",
  },
  { step: "pause_3", durationMs: 600 },
  {
    step: "dialogue_4",
    durationMs: 4200,
    speaker: "murugar",
    text: "But who is Pranav Krishnaa?",
  },
  { step: "video_reveal", durationMs: 0 },
];

interface SelectedVoices {
  krishnaVoice: SpeechSynthesisVoice | null;
  muruganVoice: SpeechSynthesisVoice | null;
}

function selectDistinctVoices(voices: SpeechSynthesisVoice[]): SelectedVoices {
  if (voices.length === 0) {
    return { krishnaVoice: null, muruganVoice: null };
  }

  const indianVoices = voices.filter((v) =>
    v.lang.toLowerCase().startsWith("en-in")
  );
  const englishVoices = voices.filter((v) =>
    v.lang.toLowerCase().startsWith("en")
  );
  const pool =
    indianVoices.length >= 2
      ? indianVoices
      : englishVoices.length >= 2
      ? [
          ...indianVoices,
          ...englishVoices.filter((v) => !indianVoices.includes(v)),
        ]
      : [...indianVoices, ...englishVoices, ...voices];

  const uniquePool: SpeechSynthesisVoice[] = [];
  for (const v of pool) {
    if (!uniquePool.some((u) => u.name === v.name && u.lang === v.lang)) {
      uniquePool.push(v);
    }
  }

  const krishnaVoice = uniquePool[0] ?? null;
  const muruganVoice =
    uniquePool.find(
      (v) => v.name !== krishnaVoice?.name || v.lang !== krishnaVoice?.lang
    ) ?? krishnaVoice;

  return { krishnaVoice, muruganVoice };
}

interface ConversationSequenceProps {
  onVideoFinished: () => void;
}

const subscribeNoop = () => () => {};

function checkSpeechSupport(): boolean {
  if (typeof window === "undefined") return true;
  return "speechSynthesis" in window;
}

export default function ConversationSequence({
  onVideoFinished,
}: ConversationSequenceProps) {
  const { hasStarted, isPaused, currentStage, setStage } =
    useFullscreenExperience();

  const [stepIndex, setStepIndex] = useState(0);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const speechSupported = useSyncExternalStore(
    subscribeNoop,
    checkSpeechSupport,
    () => true
  );

  const voicesRef = useRef<SelectedVoices>({
    krishnaVoice: null,
    muruganVoice: null,
  });
  const remainingMsRef = useRef<number>(STEP_SEQUENCE[0].durationMs);
  const stepStartedAtRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speakDelayRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const lastSpokenStepRef = useRef<number>(-1);

  const currentConfig = STEP_SEQUENCE[stepIndex];
  const currentStep = currentConfig.step;

  // Detect Web Speech API and load voices asynchronously without re-triggering step effects
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }

    const synth = window.speechSynthesis;

    const updateVoices = () => {
      const available = synth.getVoices();
      if (available.length > 0) {
        voicesRef.current = selectDistinctVoices(available);
      }
    };

    updateVoices();
    synth.addEventListener("voiceschanged", updateVoices);

    return () => {
      synth.removeEventListener("voiceschanged", updateVoices);
      synth.cancel();
    };
  }, []);

  // Sync stage transition to FullscreenExperienceProvider outside of state updaters
  useEffect(() => {
    if (
      currentStep === "video_reveal" &&
      currentStage === "playing-conversation"
    ) {
      setStage("playing-video");
    }
  }, [currentStep, currentStage, setStage]);

  const advanceStep = useCallback((fromIndex: number) => {
    setStepIndex((prev) => {
      if (prev !== fromIndex) return prev;
      const nextIndex = Math.min(fromIndex + 1, STEP_SEQUENCE.length - 1);
      remainingMsRef.current = STEP_SEQUENCE[nextIndex].durationMs;
      return nextIndex;
    });
  }, []);

  // Cancel speech immediately if paused or sound is disabled
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (isPaused || !isSoundEnabled) {
      window.speechSynthesis.cancel();
      activeUtteranceRef.current = null;
      lastSpokenStepRef.current = -1;
    }
  }, [isPaused, isSoundEnabled]);

  // Pause-aware timeline & speech-synchronized scheduler
  useEffect(() => {
    const clearTimers = () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (speakDelayRef.current !== null) {
        clearTimeout(speakDelayRef.current);
        speakDelayRef.current = null;
      }
    };

    if (currentStep === "video_reveal") {
      clearTimers();
      return;
    }

    if (!hasStarted || isPaused) {
      clearTimers();
      if (stepStartedAtRef.current !== null) {
        const elapsed = Date.now() - stepStartedAtRef.current;
        remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed);
        stepStartedAtRef.current = null;
      }
      return;
    }

    const isDialogueStep = Boolean(currentConfig.speaker && currentConfig.text);
    const canSpeak =
      isDialogueStep &&
      isSoundEnabled &&
      speechSupported &&
      typeof window !== "undefined" &&
      "speechSynthesis" in window;

    if (canSpeak && lastSpokenStepRef.current !== stepIndex) {
      lastSpokenStepRef.current = stepIndex;
      const synth = window.speechSynthesis;

      if (synth.speaking || synth.pending) {
        synth.cancel();
      }
      if (synth.paused) {
        synth.resume();
      }

      const utterance = new SpeechSynthesisUtterance(currentConfig.text!);
      const isKrishna = currentConfig.speaker === "krishnan";
      const { krishnaVoice, muruganVoice } = voicesRef.current;

      if (isKrishna) {
        if (krishnaVoice) utterance.voice = krishnaVoice;
        utterance.pitch = 1.08;
        utterance.rate = 0.96;
      } else {
        if (muruganVoice) utterance.voice = muruganVoice;
        utterance.pitch = 0.88;
        utterance.rate = 0.98;
      }
      utterance.volume = 1;
      utterance.lang = utterance.voice?.lang || "en-IN";

      let settled = false;
      const settleAndAdvance = () => {
        if (settled) return;
        settled = true;
        clearTimers();
        activeUtteranceRef.current = null;
        timerRef.current = setTimeout(() => {
          advanceStep(stepIndex);
        }, 250);
      };

      utterance.onstart = () => {
        stepStartedAtRef.current = Date.now();
      };
      utterance.onend = settleAndAdvance;
      utterance.onerror = settleAndAdvance;

      activeUtteranceRef.current = utterance;

      // Safety timeout in case a browser drops onend
      const safetyMs = Math.max(currentConfig.durationMs + 2800, 6500);
      timerRef.current = setTimeout(settleAndAdvance, safetyMs);

      // Short delay after cancel() avoids Chromium silently dropping the new utterance
      speakDelayRef.current = setTimeout(() => {
        if (!settled) {
          synth.speak(utterance);
        }
      }, 45);

      return () => {
        clearTimers();
      };
    }

    // Non-dialogue steps or muted/unsupported fallback: use timed duration
    stepStartedAtRef.current = Date.now();
    const delay = remainingMsRef.current;

    timerRef.current = setTimeout(() => {
      stepStartedAtRef.current = null;
      advanceStep(stepIndex);
    }, delay);

    return () => {
      clearTimers();
      if (stepStartedAtRef.current !== null) {
        const elapsed = Date.now() - stepStartedAtRef.current;
        remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed);
        stepStartedAtRef.current = null;
      }
    };
  }, [
    hasStarted,
    isPaused,
    stepIndex,
    currentStep,
    currentConfig,
    isSoundEnabled,
    speechSupported,
    advanceStep,
  ]);

  const toggleSound = () => {
    setIsSoundEnabled((prev) => {
      const next = !prev;
      if (!next && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      return next;
    });
  };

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
      {/* Discreet Sound Toggle Button during conversation */}
      {hasStarted && !isVideoRevealed && speechSupported && (
        <button
          type="button"
          onClick={toggleSound}
          aria-label={
            isSoundEnabled ? "Mute dialogue voices" : "Enable dialogue voices"
          }
          title={isSoundEnabled ? "Mute voices" : "Unmute voices"}
          className="conversation-sound-toggle"
        >
          {isSoundEnabled ? (
            <Volume2Icon size={16} />
          ) : (
            <VolumeXIcon size={16} />
          )}
          <span>{isSoundEnabled ? "Voice On" : "Voice Off"}</span>
        </button>
      )}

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
