"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import FloatingParticles from "./FloatingParticles";
import { useFullscreenExperience } from "./FullscreenExperienceProvider";

export default function GateEntrance() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const hasTriggeredRef = useRef(false);
  const hasNavigatedRef = useRef(false);

  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [videoSrc, setVideoSrc] = useState<
    "/gate-video.mp4" | "/gate-video-mobile.mp4"
  >("/gate-video.mp4");
  const { isPaused } = useFullscreenExperience();

  // Select mobile vs desktop/tablet video using existing 768px breakpoint,
  // and lock the source once playback starts.
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const updateSource = () => {
      if (hasTriggeredRef.current) return;
      setVideoSrc(mq.matches ? "/gate-video-mobile.mp4" : "/gate-video.mp4");
    };
    updateSource();
    mq.addEventListener("change", updateSource);
    return () => mq.removeEventListener("change", updateSource);
  }, []);

  // Prefetch destination route so navigation on video end is instantaneous
  useEffect(() => {
    router.prefetch("/birthday");
  }, [router]);

  // Clean up video resources on unmount
  useEffect(() => {
    const video = videoRef.current;
    return () => {
      if (video) {
        video.pause();
      }
    };
  }, []);

  const navigateToBirthday = useCallback(() => {
    if (hasNavigatedRef.current) return;
    hasNavigatedRef.current = true;
    router.push("/birthday");
  }, [router]);

  // Pause transition video immediately if user exits fullscreen, and resume on re-entry
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isPlayingVideo) return;

    if (isPaused) {
      if (!video.paused) {
        video.pause();
      }
      return;
    }

    if (video.paused && !hasNavigatedRef.current) {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          video.muted = true;
          video.play().catch(() => {
            navigateToBirthday();
          });
        });
      }
    }
  }, [isPaused, isPlayingVideo, navigateToBirthday]);

  const handleEnterClick = () => {
    if (isPaused || hasTriggeredRef.current) return;
    hasTriggeredRef.current = true;

    // Immediately hide gate image, text, and button; reveal video
    setIsPlayingVideo(true);

    const video = videoRef.current;
    if (!video) {
      navigateToBirthday();
      return;
    }

    video.currentTime = 0;
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Fallback if browser blocks unmuted playback despite user gesture
        video.muted = true;
        video.play().catch(() => {
          navigateToBirthday();
        });
      });
    }
  };

  return (
    <main
      className={`gate-page-root ${
        isPaused ? "invitation-backdrop-blurred" : "invitation-backdrop-clear"
      }`}
      aria-hidden={isPaused}
    >
      {/* Gate image + invitation UI: immediately removed on click */}
      {!isPlayingVideo && (
        <>
          <div className="gate-bg-image" aria-hidden="true" />
          <div className="gate-edge-blend" aria-hidden="true" />
          <FloatingParticles count={20} isPaused={isPaused} />

          <div className="gate-content-layer">
            <h1 className="gate-invitation-title">
              Click Here to Enter Into{" "}
              <span className="gate-invitation-highlight">Birthday Party</span>
            </h1>

            <motion.div
              className="gate-button-bounce-wrap"
              animate={isPaused ? { y: 0 } : { y: [0, -8, 0] }}
              transition={
                isPaused
                  ? { duration: 0.2 }
                  : {
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }
              }
            >
              <button
                type="button"
                onClick={handleEnterClick}
                disabled={isPlayingVideo || isPaused}
                className="gate-enter-button"
                aria-label="Enter Into Birthday Party"
              >
                <span>✦</span>
                <span>Enter Party</span>
                <span>✦</span>
              </button>
            </motion.div>
          </div>
        </>
      )}

      {/* Preloaded full-viewport transition video without any browser controls */}
      <video
        ref={videoRef}
        src={videoSrc}
        playsInline
        preload="auto"
        loop={false}
        controls={false}
        disablePictureInPicture
        disableRemotePlayback
        controlsList="nodownload nofullscreen noremoteplayback"
        onEnded={navigateToBirthday}
        onError={navigateToBirthday}
        onContextMenu={(e) => e.preventDefault()}
        className={`gate-transition-video ${
          isPlayingVideo
            ? "gate-transition-video-active"
            : "gate-transition-video-hidden"
        }`}
        aria-hidden={!isPlayingVideo}
      />
    </main>
  );
}
