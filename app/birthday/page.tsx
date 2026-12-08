"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import confetti from "canvas-confetti";
import FloatingParticles from "@/components/FloatingParticles";
import BirthdayFireworks from "@/components/BirthdayFireworks";
import BirthdayCountdown from "@/components/BirthdayCountdown";
import VenueDetailsSection from "@/components/VenueDetailsSection";
import SisterBrotherSection from "@/components/SisterBrotherSection";
import FloatingHomeButton from "@/components/FloatingHomeButton";
import { useFullscreenExperience } from "@/components/FullscreenExperienceProvider";

type Page2Phase =
  | "idle"
  | "teaser_typing"
  | "teaser_clear"
  | "hb_typing"
  | "hb_move_up"
  | "name_reveal"
  | "name_move_down"
  | "cake_reveal"
  | "crackers_burst"
  | "completed";

const TEASER_LINES = [
  "Wait wait... hold on! 😂",
  "You can't leave without seeing this! ❤️",
  "Our little prince has a birthday cake waiting just for you! 🎂👑"
];

const HB_FULL_TEXT = "Happy Birthday❤️";

export default function BirthdayPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const bgmRef = useRef<HTMLAudioElement | null>(null);
  const celebrationRef = useRef<HTMLElement>(null);

  const [hasVideoStarted, setHasVideoStarted] = useState(false);
  const [isVideoFinished, setIsVideoFinished] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [isBgmMuted, setIsBgmMuted] = useState(false);
  const [activeSection, setActiveSection] = useState<1 | 2 | 3 | 4>(1);
  const [page2Phase, setPage2Phase] = useState<Page2Phase>("idle");
  const [teaserCharCount, setTeaserCharCount] = useState(0);
  const [hbCharCount, setHbCharCount] = useState(0);
  const hasPage2IntroTriggeredRef = useRef(false);

  const { isPaused } = useFullscreenExperience();

  const isPage2IntroActive =
    page2Phase !== "idle" && page2Phase !== "completed";
  const shouldOverflowLock = isPaused || !isVideoFinished;
  const shouldBlockScrollInput = shouldOverflowLock || isPage2IntroActive;

  // Strict scroll lock while fullscreen is paused, landing video plays, or Page 2 intro runs
  // Note: overflow:hidden is only applied before video finishes or when paused, so scrollY
  // is never reset to 0 while Page 2 intro is active.
  useEffect(() => {
    if (shouldOverflowLock) {
      document.body.classList.add("scroll-locked");
      document.documentElement.classList.add("scroll-locked");
    } else {
      document.body.classList.remove("scroll-locked");
      document.documentElement.classList.remove("scroll-locked");
    }

    const preventScroll = (e: Event) => {
      if (shouldBlockScrollInput) {
        e.preventDefault();
      }
    };

    const preventScrollKeys = (e: KeyboardEvent) => {
      if (!shouldBlockScrollInput) return;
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

    if (shouldBlockScrollInput) {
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
  }, [shouldOverflowLock, shouldBlockScrollInput]);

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

  const section1Opacity = useTransform(scrollYProgress, [0, 0.22], [1, 0]);
  const section2Opacity = useTransform(
    scrollYProgress,
    [0.12, 0.3, 0.42, 0.6],
    [0, 1, 1, 0]
  );
  const section3Opacity = useTransform(
    scrollYProgress,
    [0.46, 0.64, 0.74, 0.92],
    [0, 1, 1, 0]
  );
  const section4Opacity = useTransform(scrollYProgress, [0.78, 0.96], [0, 1]);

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

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const next: 1 | 2 | 3 | 4 =
      v < 0.22 ? 1 : v < 0.52 ? 2 : v < 0.82 ? 3 : 4;
    setActiveSection((prev) => (prev === next ? prev : next));
  });

  // Trigger one-time Page 2 intro choreography when entering Section 2
  useEffect(() => {
    if (
      !isVideoFinished ||
      isPaused ||
      activeSection !== 2 ||
      hasPage2IntroTriggeredRef.current
    ) {
      return;
    }

    hasPage2IntroTriggeredRef.current = true;
    // Snap cleanly to Section 2 so Page 1 is fully faded out during the locked intro
    if (typeof window !== "undefined") {
      window.scrollTo({
        top: window.innerHeight,
        behavior: "instant" as ScrollBehavior,
      });
    }
    queueMicrotask(() => {
      setTeaserCharCount(0);
      setHbCharCount(0);
      setPage2Phase("teaser_typing");
    });
  }, [isVideoFinished, isPaused, activeSection]);

  // Drive Page 2 one-time typing & reveal choreography
  useEffect(() => {
    if (isPaused || page2Phase === "idle" || page2Phase === "completed") {
      return;
    }

    if (page2Phase === "teaser_typing") {
      const fullTeaser = TEASER_LINES.join("\n");
      const totalChars = fullTeaser.length;
      if (teaserCharCount < totalChars) {
        const currentChar = fullTeaser[teaserCharCount];
        const delay = currentChar === "\n" ? 180 : 80;
        const t = setTimeout(() => {
          setTeaserCharCount((c) => c + 1);
        }, delay);
        return () => clearTimeout(t);
      }
      const holdTimer = setTimeout(() => {
        setPage2Phase("teaser_clear");
      }, 1500);
      return () => clearTimeout(holdTimer);
    }

    if (page2Phase === "teaser_clear") {
      const t = setTimeout(() => {
        setPage2Phase("hb_typing");
      }, 10);
      return () => clearTimeout(t);
    }

    if (page2Phase === "hb_typing") {
      if (hbCharCount < HB_FULL_TEXT.length) {
        const t = setTimeout(() => {
          setHbCharCount((c) => c + 1);
        }, 100);
        return () => clearTimeout(t);
      }
      const holdTimer = setTimeout(() => {
        setPage2Phase("hb_move_up");
      }, 50);
      return () => clearTimeout(holdTimer);
    }

    if (page2Phase === "hb_move_up") {
      const t = setTimeout(() => {
        setPage2Phase("name_reveal");
      }, 50);
      return () => clearTimeout(t);
    }

    if (page2Phase === "name_reveal") {
      const t = setTimeout(() => {
        setPage2Phase("name_move_down");
      }, 50);
      return () => clearTimeout(t);
    }

    if (page2Phase === "name_move_down") {
      const t = setTimeout(() => {
        setPage2Phase("cake_reveal");
      }, 50);
      return () => clearTimeout(t);
    }

    if (page2Phase === "cake_reveal") {
      const t = setTimeout(() => {
        setPage2Phase("crackers_burst");
      }, 50);
      return () => clearTimeout(t);
    }

    if (page2Phase === "crackers_burst") {
      const colors = ["#FFD700", "#542879", "#E9D9FF", "#FFF8E7", "#FF4D8D"];
      confetti({
        particleCount: 45,
        angle: 60,
        spread: 58,
        origin: { x: 0.04, y: 0.62 },
        colors,
      });
      confetti({
        particleCount: 45,
        angle: 120,
        spread: 58,
        origin: { x: 0.96, y: 0.62 },
        colors,
      });
      const t = setTimeout(() => {
        setPage2Phase("completed");
      }, 1450);
      return () => clearTimeout(t);
    }
  }, [page2Phase, teaserCharCount, hbCharCount, isPaused]);

  const handleScrollToNextSection = () => {
    if (isPaused || !isVideoFinished || isPage2IntroActive || typeof window === "undefined") {
      return;
    }
    const targetTop = activeSection * window.innerHeight;
    window.scrollTo({
      top: targetTop,
      behavior: "smooth",
    });
  };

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
      {/* PAGE 1: Birthday Landing Video */}
      <motion.section
        style={{
          opacity: isPage2IntroActive ? 0 : isVideoFinished ? section1Opacity : 1,
          pointerEvents: isPage2IntroActive
            ? "none"
            : isVideoFinished
            ? section1Pointer
            : "auto",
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
            opacity: isPage2IntroActive ? 1 : section2Opacity,
            pointerEvents: isPage2IntroActive ? "auto" : section2Pointer,
          }}
          className="birthday-celebration-section birthday-section-sticky-2"
        >
          <FloatingParticles count={28} isPaused={isPaused} />
          <BirthdayFireworks
            isPaused={isPaused}
            active={
              isVideoFinished &&
              (page2Phase === "crackers_burst" || page2Phase === "completed")
            }
          />

          {/* One-time Teaser Typing Overlay (scroll locked) */}
          <AnimatePresence>
            {(page2Phase === "teaser_typing" ||
              page2Phase === "teaser_clear") && (
              <motion.div
                key="page2-teaser"
                initial={{ opacity: 0 }}
                animate={{
                  opacity: page2Phase === "teaser_clear" ? 0 : 1,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className="page2-teaser-overlay"
                aria-live="polite"
              >
                <div className="page2-teaser-box">
                  {TEASER_LINES.join("\n")
                    .slice(0, teaserCharCount)
                    .split("\n")
                    .map((line, idx, arr) => (
                      <p key={idx} className="page2-teaser-line">
                        {line}
                        {idx === arr.length - 1 &&
                          page2Phase === "teaser_typing" && (
                            <span className="page2-typing-cursor">|</span>
                          )}
                      </p>
                    ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="birthday-celebration-content">
            {/* 1. Heading - Types at center, then glides up to top */}
            <motion.header
              initial={{ opacity: 0, y: "22vh" }}
              animate={
                page2Phase === "hb_typing"
                  ? { opacity: 1, y: "22vh" }
                  : page2Phase === "hb_move_up" ||
                    page2Phase === "name_reveal" ||
                    page2Phase === "name_move_down" ||
                    page2Phase === "cake_reveal" ||
                    page2Phase === "completed"
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: "22vh" }
              }
              transition={{ duration: 1.05, ease: "easeInOut" }}
              className="birthday-celebration-header"
            >
              <motion.div
                animate={{
                  opacity:
                    page2Phase === "hb_move_up" ||
                    page2Phase === "name_reveal" ||
                    page2Phase === "name_move_down" ||
                    page2Phase === "cake_reveal" ||
                    page2Phase === "crackers_burst" ||
                    page2Phase === "completed"
                      ? 1
                      : 0,
                }}
                transition={{ duration: 0.6 }}
                className="birthday-ornament-row"
                aria-hidden="true"
              >
                <span className="birthday-ornament-line-l" />
                <span className="birthday-ornament-star">✦</span>
                <span className="birthday-ornament-line-r" />
              </motion.div>

              <h2 className="birthday-celebration-title">
                {page2Phase === "hb_typing"
                  ? HB_FULL_TEXT.slice(0, hbCharCount)
                  : HB_FULL_TEXT}
                {page2Phase === "hb_typing" && (
                  <span className="page2-typing-cursor">|</span>
                )}
              </h2>

              <motion.div
                animate={{
                  opacity:
                    page2Phase === "hb_move_up" ||
                    page2Phase === "name_reveal" ||
                    page2Phase === "name_move_down" ||
                    page2Phase === "cake_reveal" ||
                    page2Phase === "crackers_burst" ||
                    page2Phase === "completed"
                      ? 1
                      : 0,
                }}
                transition={{ duration: 0.6 }}
                className="birthday-ornament-row"
                aria-hidden="true"
              >
                <span className="birthday-ornament-line-l" />
                <span className="birthday-ornament-flourish">❦</span>
                <span className="birthday-ornament-line-r" />
              </motion.div>
            </motion.header>

            {/* 2. Cake Image - Reveals 0 -> 100% at center after name moves down */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={
                page2Phase === "cake_reveal" ||
                page2Phase === "crackers_burst" ||
                page2Phase === "completed"
                  ? { opacity: 1, scale: 1 }
                  : { opacity: 0, scale: 0.94 }
              }
              transition={{ duration: 1.15, ease: "easeOut" }}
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

            {/* 3. Baby Name Image - Reveals 0 -> 100% at center, then glides down */}
            <motion.div
              initial={{ opacity: 0, y: "-20vh" }}
              animate={
                page2Phase === "name_reveal"
                  ? { opacity: 1, y: "-20vh" }
                  : page2Phase === "name_move_down" ||
                    page2Phase === "cake_reveal" ||
                    page2Phase === "crackers_burst" ||
                    page2Phase === "completed"
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: "-20vh" }
              }
              transition={{
                opacity: { duration: 1.05, ease: "easeOut" },
                y: { duration: 1.05, ease: "easeInOut" },
              }}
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
            opacity: isPage2IntroActive ? 0 : section3Opacity,
            pointerEvents: isPage2IntroActive ? "none" : section3Pointer,
          }}
          className="birthday-section-sticky-3"
        >
          <VenueDetailsSection />
        </motion.div>
      )}

      {/* PAGE 4: Sister and Brother Photo Section */}
      {isVideoFinished && (
        <motion.div
          style={{
            opacity: isPage2IntroActive ? 0 : section4Opacity,
            pointerEvents: isPage2IntroActive ? "none" : section4Pointer,
          }}
          className="birthday-section-final-4"
        >
          <SisterBrotherSection />
        </motion.div>
      )}
      </main>

      {/* Fixed Top Countdown Timer (outside filtered main so position:fixed sticks to viewport) */}
      <BirthdayCountdown visible={isVideoFinished && !isPaused} />

      {/* Small Animated Scroll-Down Indicator for Sections 2 & 3 */}
      {isVideoFinished &&
        !isPaused &&
        !isPage2IntroActive &&
        (activeSection === 2 || activeSection === 3) && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.3 }}
          onClick={handleScrollToNextSection}
          aria-label="Scroll down to next section"
          className="birthday-next-scroll-indicator"
        >
          <span className="birthday-next-scroll-text">Scroll Down</span>
          <span className="birthday-next-scroll-circle" aria-hidden="true">
            <motion.span
              animate={{ y: [0, 3, 0] }}
              transition={{ duration: 1.3, repeat: Infinity, ease: "easeInOut" }}
            >
              ↓
            </motion.span>
          </span>
        </motion.button>
      )}

      {/* Floating Menu Button (Home + BGM Mute/Unmute) */}
      <FloatingHomeButton
        visible={isVideoFinished && !isPaused}
        isMuted={isBgmMuted}
        onToggleMute={handleToggleBgmMute}
      />
    </>
  );
}
