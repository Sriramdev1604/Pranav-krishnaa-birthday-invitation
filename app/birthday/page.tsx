"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import FloatingParticles from "@/components/FloatingParticles";
import BirthdayFireworks from "@/components/BirthdayFireworks";
import { useFullscreenExperience } from "@/components/FullscreenExperienceProvider";

export default function BirthdayPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const celebrationRef = useRef<HTMLElement>(null);

  const [hasVideoStarted, setHasVideoStarted] = useState(false);
  const [isVideoFinished, setIsVideoFinished] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [isMutedFallback, setIsMutedFallback] = useState(false);

  const { isPaused } = useFullscreenExperience();

  const shouldLockScroll = isPaused || !isVideoFinished;

  // Strict scroll lock while fullscreen is paused or landing video is still playing
  useEffect(() => {
    if (shouldLockScroll) {
      document.body.classList.add("scroll-locked");
      document.documentElement.classList.add("scroll-locked");
    } else {
      document.body.classList.remove("scroll-locked");
      document.documentElement.classList.remove("scroll-locked");
    }

    const preventScroll = (e: Event) => {
      if (shouldLockScroll) {
        e.preventDefault();
      }
    };

    const preventScrollKeys = (e: KeyboardEvent) => {
      if (!shouldLockScroll) return;
      const scrollKeys = [
        "ArrowUp",
        "ArrowDown",
        "PageUp",
        "PageDown",
        "Home",
        "End",
        " ",
      ];
      if (scrollKeys.includes(e.key)) {
        e.preventDefault();
      }
    };

    if (shouldLockScroll) {
      window.addEventListener("wheel", preventScroll, { passive: false });
      window.addEventListener("touchmove", preventScroll, { passive: false });
      window.addEventListener("keydown", preventScrollKeys);
    }

    return () => {
      document.body.classList.remove("scroll-locked");
      document.documentElement.classList.remove("scroll-locked");
      window.removeEventListener("wheel", preventScroll);
      window.removeEventListener("touchmove", preventScroll);
      window.removeEventListener("keydown", preventScrollKeys);
    };
  }, [shouldLockScroll]);

  // Synchronize landing video playback with fullscreen state
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isPaused) {
      if (!video.paused) {
        video.pause();
      }
      return;
    }

    if (isVideoFinished) return;

    video.muted = false;
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setHasVideoStarted(true);
          setAutoplayBlocked(false);
          setIsMutedFallback(false);
        })
        .catch(() => {
          // Browser blocked unmuted autoplay: fall back to muted playback and offer tap-for-sound
          video.muted = true;
          video
            .play()
            .then(() => {
              setHasVideoStarted(true);
              setAutoplayBlocked(false);
              setIsMutedFallback(true);
            })
            .catch(() => {
              setAutoplayBlocked(true);
            });
        });
    }
  }, [isPaused, isVideoFinished]);

  // Clean up video on unmount
  useEffect(() => {
    const video = videoRef.current;
    return () => {
      if (video) {
        video.pause();
      }
    };
  }, []);

  const handleManualPlay = () => {
    if (isPaused || isVideoFinished) return;
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    video
      .play()
      .then(() => {
        setHasVideoStarted(true);
        setAutoplayBlocked(false);
        setIsMutedFallback(false);
      })
      .catch(() => {
        setAutoplayBlocked(true);
      });
  };

  const handleUnmute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    setIsMutedFallback(false);
    if (video.paused) {
      video.play().catch(() => {});
    }
  };

  const handleVideoEnded = useCallback(() => {
    setIsVideoFinished(true);
  }, []);

  const handleScrollToCelebration = () => {
    if (isPaused || !isVideoFinished) return;
    if (typeof window !== "undefined") {
      window.scrollTo({
        top: window.innerHeight,
        behavior: "smooth",
      });
    }
  };

  // Smooth opacity crossfade matching parent route (/):
  // upper page fades out while lower page fades in on scroll
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const section1Opacity = useTransform(scrollYProgress, [0, 0.45], [1, 0]);
  const section2Opacity = useTransform(scrollYProgress, [0.35, 0.8], [0, 1]);

  return (
    <main
      ref={containerRef}
      className={`birthday-page-main ${
        !isVideoFinished ? "birthday-page-locked" : "birthday-page-unlocked"
      } ${
        isPaused ? "invitation-backdrop-blurred" : "invitation-backdrop-clear"
      }`}
      aria-hidden={isPaused}
    >
      {/* PAGE 1: Birthday Landing Video */}
      <motion.section
        style={{
          opacity: isVideoFinished ? section1Opacity : 1,
        }}
        className={`birthday-video-section ${
          isVideoFinished ? "section-one-sticky" : "section-one-relative"
        }`}
      >
        <video
          ref={videoRef}
          src="/birthday-landing-video.mp4"
          autoPlay
          playsInline
          preload="auto"
          loop={false}
          controls={false}
          disablePictureInPicture
          disableRemotePlayback
          controlsList="nodownload nofullscreen noremoteplayback"
          onPlay={() => setHasVideoStarted(true)}
          onEnded={handleVideoEnded}
          onContextMenu={(e) => e.preventDefault()}
          className="birthday-landing-video"
        />

        {/* Welcome Text Overlay above the video */}
        {hasVideoStarted && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={isPaused ? { opacity: 0.4, y: -12 } : { opacity: 1, y: 0 }}
            transition={{ duration: isPaused ? 0 : 0.9, ease: "easeOut" }}
            className="birthday-welcome-overlay"
          >
            <h1 className="birthday-welcome-title">Welcome You All</h1>
          </motion.div>
        )}

        {/* Discreet fallback only if browser strictly blocks autoplay */}
        {autoplayBlocked && !hasVideoStarted && !isVideoFinished && !isPaused && (
          <button
            type="button"
            onClick={handleManualPlay}
            className="birthday-autoplay-fallback"
          >
            ▶ Tap to Play Video
          </button>
        )}

        {/* Discreet sound button if browser forced muted autoplay fallback */}
        {isMutedFallback && hasVideoStarted && !isVideoFinished && !isPaused && (
          <button
            type="button"
            onClick={handleUnmute}
            className="birthday-sound-fallback"
          >
            🔊 Tap for Sound
          </button>
        )}

        {/* Prominent Scroll Down button strictly visible via z-index once video ends */}
        {isVideoFinished && !isPaused && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.7 }}
            className="birthday-scroll-cta"
            onClick={handleScrollToCelebration}
            aria-label="Scroll down to birthday celebration"
          >
            <span className="birthday-scroll-cta-label">
              Scroll Down to Celebrate
            </span>
            <div className="birthday-scroll-cta-circle">
              <motion.span
                animate={{ y: [0, 5, 0] }}
                transition={{
                  duration: 1.4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                ↓
              </motion.span>
            </div>
          </motion.button>
        )}
      </motion.section>

      {/* PAGE 2: Birthday Celebration (accessible only after video completes) */}
      {isVideoFinished && (
        <motion.section
          ref={celebrationRef}
          style={{
            opacity: section2Opacity,
          }}
          className="birthday-celebration-section"
        >
          <FloatingParticles count={28} isPaused={isPaused} />
          <BirthdayFireworks isPaused={isPaused} active={isVideoFinished} />

          <div className="birthday-celebration-content">
            {/* 1. Heading - Top */}
            <motion.header
              initial={{ opacity: 0, y: -18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.85, ease: "easeOut" }}
              className="birthday-celebration-header"
            >
              <div className="birthday-ornament-row" aria-hidden="true">
                <span className="birthday-ornament-line-l" />
                <span className="birthday-ornament-star">✦</span>
                <span className="birthday-ornament-line-r" />
              </div>

              <h2 className="birthday-celebration-title">HAPPY BIRTHDAY</h2>

              <div className="birthday-ornament-row" aria-hidden="true">
                <span className="birthday-ornament-line-l" />
                <span className="birthday-ornament-flourish">❦</span>
                <span className="birthday-ornament-line-r" />
              </div>
            </motion.header>

            {/* 2. Cake Image - Centre */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.95, delay: 0.15, ease: "easeOut" }}
              className="birthday-cake-wrapper"
            >
              <div className="birthday-cake-glow" aria-hidden="true" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/cake.png"
                alt="First Birthday Cake"
                className="birthday-cake-image"
              />
            </motion.div>

            {/* 3. Baby Name Image - Bottom */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.9, delay: 0.25, ease: "easeOut" }}
              className="birthday-name-wrapper"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/pranav-krishna-name.png"
                alt="Pranav Krishna"
                className="birthday-name-image"
              />
            </motion.div>
          </div>
        </motion.section>
      )}
    </main>
  );
}
