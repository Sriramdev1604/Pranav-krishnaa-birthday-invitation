"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import DivineIntroduction from "@/components/DivineIntroduction";
import GrandparentsSection from "@/components/GrandparentsSection";
import { useFullscreenExperience } from "@/components/FullscreenExperienceProvider";

export default function Home() {
  const [isVideoFinished, setIsVideoFinished] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { isPaused, currentStage, setStage } = useFullscreenExperience();

  const shouldLockScroll = isPaused || !isVideoFinished;

  // Strict scroll lock when outside fullscreen or before video finishes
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

  // Track whether the user is viewing Section 2 (Grandparents' Love)
  useEffect(() => {
    if (!isVideoFinished || isPaused) return;

    const handleScroll = () => {
      const inSecondSection = window.scrollY > window.innerHeight * 0.35;
      if (inSecondSection && currentStage !== "showing-grandparents") {
        setStage("showing-grandparents");
      } else if (!inSecondSection && currentStage === "showing-grandparents") {
        setStage("video-completed");
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isVideoFinished, isPaused, currentStage, setStage]);

  // Pure opacity crossfade (no scaling of full-screen sections so no boxed boundaries appear)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const section1Opacity = useTransform(scrollYProgress, [0, 0.45], [1, 0]);
  const section2Opacity = useTransform(scrollYProgress, [0.35, 0.8], [0, 1]);

  const handleVideoFinished = () => {
    setIsVideoFinished(true);
  };

  const handleScrollDown = () => {
    if (isPaused) return;
    if (typeof window !== "undefined") {
      window.scrollTo({
        top: window.innerHeight,
        behavior: "smooth",
      });
    }
  };

  return (
    <>
      <main
        ref={containerRef}
        className={`page-main ${
          !isVideoFinished ? "page-main-locked" : "page-main-unlocked"
        } ${
          isPaused ? "invitation-backdrop-blurred" : "invitation-backdrop-clear"
        }`}
        aria-hidden={isPaused}
      >
        {/* SECTION 1: Divine Conversation & Baby Video Reveal */}
        <motion.section
          style={{
            opacity: isVideoFinished ? section1Opacity : 1,
          }}
          className={`section-one-wrapper ${
            isVideoFinished ? "section-one-sticky" : "section-one-relative"
          }`}
        >
          <DivineIntroduction onVideoFinished={handleVideoFinished} />

          {/* Scroll invitation button after video ends */}
          {isVideoFinished && !isPaused && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 1 }}
              className="scroll-cta"
              onClick={handleScrollDown}
            >
              <span className="scroll-cta-label">
                Scroll for Grandparents&apos; Love
              </span>
              <div className="scroll-cta-circle">
                <motion.span
                  animate={{ y: [0, 4, 0] }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  ↓
                </motion.span>
              </div>
            </motion.div>
          )}
        </motion.section>

        {/* SECTION 2: Grandparents' Love */}
        {isVideoFinished && (
          <motion.section
            style={{
              opacity: section2Opacity,
            }}
            className="section-two-wrapper"
          >
            <GrandparentsSection />
          </motion.section>
        )}
      </main>
    </>
  );
}
