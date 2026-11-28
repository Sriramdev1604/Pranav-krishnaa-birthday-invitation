"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import FloatingParticles from "./FloatingParticles";
import { useFullscreenExperience } from "./FullscreenExperienceProvider";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.35,
      delayChildren: 0.2,
    },
  },
};

const leftGrandmaVariants: Variants = {
  hidden: { opacity: 0, x: -70, y: 30, scale: 0.95 },
  visible: {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    transition: { duration: 1.4, ease: "easeOut" },
  },
};

const rightGrandmaVariants: Variants = {
  hidden: { opacity: 0, x: 70, y: 30, scale: 0.95 },
  visible: {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    transition: { duration: 1.4, ease: "easeOut" },
  },
};

const titleVariants: Variants = {
  hidden: { opacity: 0, scale: 0.88, y: 20 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 1.1, ease: "easeOut" },
  },
};

const lineVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, ease: "easeOut" },
  },
};

export default function GrandparentsSection() {
  const { isPaused } = useFullscreenExperience();

  return (
    <section className="grandparents-section">
      {/* Background stars & particles */}
      <FloatingParticles count={25} isPaused={isPaused} />

      {/* Atmospheric Radial Gradient Lighting */}
      <div className="grandparents-ambient-glow" />

      {/* Main Content Area */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView={isPaused ? undefined : "visible"}
        viewport={{ once: true, amount: 0.25 }}
        className="grandparents-inner"
      >
        {/* Top Header Badge */}
        <motion.div variants={titleVariants} className="grandparents-badge-wrap">
          <div className="grandparents-badge">
            <span className="grandparents-badge-dot" />
            <span className="grandparents-badge-text">
              A Legacy of Infinite Affection
            </span>
          </div>
        </motion.div>

        {/* Desktop 3-Column / Mobile Stacked Layout */}
        <div className="grandparents-grid">
          {/* LEFT: Mom's Grandmother */}
          <motion.div
            variants={leftGrandmaVariants}
            className="grandma-column grandma-column-left"
          >
            <div className="grandma-card-wrap">
              {/* Golden & Purple Aura */}
              <div className="grandma-card-aura" />

              {/* Grandma Frame */}
              <div className="grandma-frame-border">
                <div
                  style={{ position: "relative" }}
                  className="grandma-image-box"
                >
                  <Image
                    src="/momgrandma.png"
                    alt="Mom's Grandmother"
                    fill
                    sizes="(max-width: 640px) 192px, (max-width: 1024px) 256px, 280px"
                    style={{ objectFit: "contain", objectPosition: "center" }}
                  />
                </div>
              </div>

              {/* Label */}
              <div className="grandma-label">
                <span className="grandma-label-title">
                  Mom&apos;s Grandmother
                </span>
                <p className="grandma-label-sub">
                  Boundless Love &amp; Tenderness
                </p>
              </div>
            </div>
          </motion.div>

          {/* CENTER: Emotional Title & Love Message */}
          <div className="grandparents-center">
            {/* Title */}
            <motion.h2
              variants={titleVariants}
              className="grandparents-title"
            >
              Two Hearts, One Little Prince
            </motion.h2>

            {/* Decorative Divider */}
            <motion.div
              variants={lineVariants}
              className="grandparents-divider"
            >
              <div className="grandparents-divider-line-l" />
              <span style={{ fontSize: "0.875rem", color: "#FFD700" }}>❦</span>
              <div className="grandparents-divider-line-r" />
            </motion.div>

            {/* Love Message Paragraphs */}
            <div className="grandparents-message">
              <motion.p variants={lineVariants}>
                From the{" "}
                <span className="grandparents-highlight">
                  warmth of loving hearts
                </span>{" "}
                to the sweetest little smiles, a special bond is being written
                every day.
              </motion.p>

              <motion.p variants={lineVariants}>
                A{" "}
                <span className="grandparents-highlight">
                  love that needs no words
                </span>
                , a blessing that lasts forever, and countless prayers wrapped
                around one precious little soul.
              </motion.p>

              <motion.p
                variants={lineVariants}
                className="grandparents-closing"
              >
                For{" "}
                <span className="grandparents-name-highlight">
                  Pranav Krishnaa
                </span>
                , the love of grandparents is a treasure that will remain
                timeless.
              </motion.p>
            </div>

            {/* Golden Footer Seal */}
            <motion.div variants={lineVariants} className="grandparents-seal">
              <span>✦</span>
              <span>With Everlasting Blessings</span>
              <span>✦</span>
            </motion.div>
          </div>

          {/* RIGHT: Father's Grandmother */}
          <motion.div
            variants={rightGrandmaVariants}
            className="grandma-column grandma-column-right"
          >
            <div className="grandma-card-wrap">
              {/* Golden & Purple Aura */}
              <div className="grandma-card-aura" />

              {/* Grandma Frame */}
              <div className="grandma-frame-border">
                <div
                  style={{ position: "relative" }}
                  className="grandma-image-box"
                >
                  <Image
                    src="/fathergrandma.png"
                    alt="Father's Grandmother"
                    fill
                    sizes="(max-width: 640px) 192px, (max-width: 1024px) 256px, 280px"
                    style={{ objectFit: "contain", objectPosition: "center" }}
                  />
                </div>
              </div>

              {/* Label */}
              <div className="grandma-label">
                <span className="grandma-label-title">
                  Father&apos;s Grandmother
                </span>
                <p className="grandma-label-sub">
                  Gentle Grace &amp; Unwavering Prayers
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Proceed to Party Gate */}
        <motion.div
          variants={lineVariants}
          className="grandparents-gate-cta-wrap"
        >
          <Link href="/gate" className="grandparents-gate-cta">
            <span>✦</span>
            <span>Enter Birthday Party Gate</span>
            <span>→</span>
          </Link>
        </motion.div>

        {/* Bottom subtle gold accent line */}
        <div className="grandparents-footer">
          Celebrating the Divine Gift of Baby Pranav Krishnaa
        </div>
      </motion.div>
    </section>
  );
}
