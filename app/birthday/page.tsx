"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import FloatingParticles from "@/components/FloatingParticles";
import BirthdayFireworks from "@/components/BirthdayFireworks";
import BirthdayCountdown from "@/components/BirthdayCountdown";
import VenueDetailsSection from "@/components/VenueDetailsSection";
import SisterBrotherSection from "@/components/SisterBrotherSection";
import FloatingHomeButton from "@/components/FloatingHomeButton";
import { useFullscreenExperience } from "@/components/FullscreenExperienceProvider";

export default function BirthdayPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const bgmRef = useRef<HTMLAudioElement | null>(null);
  const celebrationRef = useRef<HTMLElement>(null);

  const [hasVideoStarted, setHasVideoStarted] = useState(false);
  const [isVideoFinished, setIsVideoFinished] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [isBgmMuted, setIsBgmMuted] = useState(false);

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
        })
        .catch(() => {
          setAutoplayBlocked(true);
        });
    }
  }, [isPaused, isVideoFinished]);

  // Clean up video and background music on unmount
  useEffect(() => {
    const video = videoRef.current;
    return () => {
      if (video) {
        video.pause();
      }
      if (bgmRef.current) {
        bgmRef.current.pause();
        bgmRef.current.currentTime = 0;
        bgmRef.current = null;
      }
    };
  }, []);

  // Play /bgm.mp3 in background once landing video finishes and scroll is enabled
  useEffect(() => {
    if (!isVideoFinished) return;

    if (!bgmRef.current) {
      const audio = new Audio("/bgm.mp3");
      audio.loop = true;
      audio.volume = 0.65;
      audio.muted = isBgmMuted;
      bgmRef.current = audio;
    }

    const audio = bgmRef.current;
    audio.muted = isBgmMuted;

    if (isPaused) {
      if (!audio.paused) {
        audio.pause();
      }
      return;
    }

    audio.play().catch(() => {
      // Browser may block unmuted playback if no recent gesture; user can unmute via menu
    });
  }, [isVideoFinished, isPaused, isBgmMuted]);

  const handleToggleBgmMute = useCallback(() => {
    setIsBgmMuted((prev) => {
      const next = !prev;
      const audio = bgmRef.current;
      if (audio) {
        audio.muted = next;
        if (!next && audio.paused && !isPaused) {
          audio.play().catch(() => {});
        }
      }
      return next;
    });
  }, [isPaused]);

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
      })
      .catch(() => {
        setAutoplayBlocked(true);
      });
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

  // Smooth opacity crossfade across all 4 sections on scroll:
  // 1 (Landing Video) -> 2 (Cake & Name) -> 3 (Venue Details) -> 4 (Siblings)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const section1Opacity = useTransform(scrollYProgress, [0, 0.14, 0.26], [1, 1, 0]);
  const section2Opacity = useTransform(
    scrollYProgress,
    [0.18, 0.3, 0.44, 0.56],
    [0, 1, 1, 0]
  );
  const section3Opacity = useTransform(
    scrollYProgress,
    [0.48, 0.6, 0.74, 0.86],
    [0, 1, 1, 0]
  );
  const section4Opacity = useTransform(scrollYProgress, [0.78, 0.9, 1], [0, 1, 1]);

  const section1Pointer = useTransform(scrollYProgress, (v) =>
    v < 0.22 ? "auto" : "none"
  );
  const section2Pointer = useTransform(scrollYProgress, (v) =>
    v >= 0.22 && v < 0.52 ? "auto" : "none"
  );
  const section3Pointer = useTransform(scrollYProgress, (v) =>
    v >= 0.52 && v < 0.82 ? "auto" : "none"
  );
  const section4Pointer = useTransform(scrollYProgress, (v) =>
    v >= 0.82 ? "auto" : "none"
  );

  return (
    <>
      <main
        ref={containerRef}
        className={`birthday-page-main ${
          !isVideoFinished ? "birthday-page-locked" : "birthday-page-unlocked"
        } ${
          isPaused ? "invitation-backdrop-blurred" : "invitation-backdrop-clear"
        }`}
        aria-hidden={isPaused}
      >
        <div className={isVideoFinished ? "birthday-sticky-stage" : ""}>
          {/* PAGE 1: Birthday Landing Video */}
          <motion.section
            style={{
              opacity: isVideoFinished ? section1Opacity : 1,
              pointerEvents: isVideoFinished ? section1Pointer : "auto",
              zIndex: 10,
            }}
            className={`birthday-video-section ${
              isVideoFinished ? "birthday-stage-layer" : "section-one-relative"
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

        {/* Welcome Text Overlay only while video is playing */}
        {hasVideoStarted && !isVideoFinished && (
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
            pointerEvents: section2Pointer,
            zIndex: 20,
          }}
          className="birthday-celebration-section birthday-stage-layer"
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

      {/* PAGE 3: Birthday Event & Venue Details */}
      {isVideoFinished && (
        <motion.div
          style={{
            opacity: section3Opacity,
            pointerEvents: section3Pointer,
            zIndex: 30,
          }}
          className="birthday-stage-layer"
        >
          <VenueDetailsSection />
        </motion.div>
      )}

      {/* PAGE 4: Sister and Brother Photo Section */}
      {isVideoFinished && (
        <motion.div
          style={{
            opacity: section4Opacity,
            pointerEvents: section4Pointer,
            zIndex: 40,
          }}
          className="birthday-stage-layer"
        >
          <SisterBrotherSection />
        </motion.div>
      )}
        </div>
      </main>

      {/* Fixed Top Countdown Timer (outside filtered main so position:fixed sticks to viewport) */}
      <BirthdayCountdown visible={isVideoFinished && !isPaused} />

      {/* Floating Menu Button (Home + BGM Mute/Unmute) */}
      <FloatingHomeButton
        visible={isVideoFinished && !isPaused}
        isMuted={isBgmMuted}
        onToggleMute={handleToggleBgmMute}
      />
    </>
  );
}
