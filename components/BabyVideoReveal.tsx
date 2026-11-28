"use client";

import React, { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useFullscreenExperience } from "./FullscreenExperienceProvider";

interface BabyVideoRevealProps {
  onVideoEnded: () => void;
}

export default function BabyVideoReveal({ onVideoEnded }: BabyVideoRevealProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasEnded, setHasEnded] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const { isPaused, currentStage, setStage } = useFullscreenExperience();

  const isVideoCompleted =
    hasEnded ||
    currentStage === "video-completed" ||
    currentStage === "showing-grandparents";

  // Synchronize video playback strictly with fullscreen pause/resume state
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isPaused) {
      if (!video.paused) {
        video.pause();
      }
      return;
    }

    // Never replay a completed video
    if (isVideoCompleted) {
      return;
    }

    video.muted = true;
    const playPromise = video.play();

    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsPlaying(true);
          setAutoplayBlocked(false);
        })
        .catch((error) => {
          console.warn("Autoplay was prevented by browser policy:", error);
          setAutoplayBlocked(true);
        });
    }
  }, [isPaused, isVideoCompleted]);

  const handleManualPlay = () => {
    if (isPaused || isVideoCompleted) return;
    const video = videoRef.current;
    if (video) {
      video.muted = true;
      video
        .play()
        .then(() => {
          setIsPlaying(true);
          setAutoplayBlocked(false);
        })
        .catch((err) => console.error("Manual play error:", err));
    }
  };

  const handleEnded = () => {
    if (hasEnded) return;
    setHasEnded(true);
    setIsPlaying(false);
    setStage("video-completed");
    onVideoEnded();
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1.1, ease: "easeOut" }}
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
      }}
    >
      {/* Cinematic Golden Border Video Frame with Corner Accents */}
      <div className="cinematic-video-frame">
        {/* Corner Accents (⌜ ⌝ ⌞ ⌟) */}
        <div className="corner-accent corner-tl" />
        <div className="corner-accent corner-tr" />
        <div className="corner-accent corner-bl" />
        <div className="corner-accent corner-br" />

        <video
          ref={videoRef}
          src="/baby-video.mp4"
          playsInline
          muted
          preload="auto"
          loop={false}
          controls={false}
          disablePictureInPicture
          onEnded={handleEnded}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          className="cinematic-video-el pointer-events-none select-none"
        >
          <source src="/baby-video.webm" type="video/webm" />
          <source src="/baby-video.mp4" type="video/mp4" />
          Your browser does not support HTML5 video.
        </video>

        {/* Discreet fallback button if autoplay is blocked by strict browser policy */}
        {autoplayBlocked && !isPlaying && !isVideoCompleted && !isPaused && (
          <button
            type="button"
            onClick={handleManualPlay}
            style={{
              position: "absolute",
              padding: "0.6rem 1.25rem",
              borderRadius: "9999px",
              backgroundColor: "rgba(23, 13, 41, 0.9)",
              border: "1.5px solid #FFD700",
              color: "#FFD700",
              fontWeight: 600,
              cursor: "pointer",
              boxShadow: "0 0 20px #FFD700",
              zIndex: 30,
            }}
          >
            ▶ Tap to Play Video
          </button>
        )}
      </div>
    </motion.div>
  );
}
