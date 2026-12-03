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
      staggerChildren: 0.25,
      delayChildren: 0.15,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.9, ease: "easeOut" },
  },
};

export default function ParentsSection() {
  const { isPaused } = useFullscreenExperience();

  return (
    <section className="grandparents-section">
      <FloatingParticles count={25} isPaused={isPaused} />
      <div className="grandparents-ambient-glow" />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView={isPaused ? undefined : "visible"}
        viewport={{ once: true, amount: 0.2 }}
        className="parents-inner"
      >
        {/* Top Header Badge */}
        <motion.div variants={itemVariants} className="grandparents-badge-wrap">
          <div className="grandparents-badge">
            <span className="grandparents-badge-dot" />
            <span className="grandparents-badge-text">
              With Endless Love &amp; Blessings
            </span>
          </div>
        </motion.div>

        {/* Parents Photo */}
        <motion.div variants={itemVariants} className="parents-photo-wrap">
          <div className="parents-photo-aura" aria-hidden="true" />
          <div className="parents-frame-border">
            <div className="parents-image-box">
              <Image
                src="/parents.jpg"
                alt="Pranav Krishnaa's Parents"
                width={720}
                height={540}
                sizes="(max-width: 640px) 84vw, 380px"
                className="parents-image-el"
              />
            </div>
          </div>
        </motion.div>

        {/* Short Heading */}
        <motion.h2 variants={itemVariants} className="parents-title">
          A World of Love, From Amma &amp; Appa
        </motion.h2>

        {/* Decorative Divider */}
        <motion.div variants={itemVariants} className="grandparents-divider">
          <div className="grandparents-divider-line-l" />
          <span style={{ fontSize: "0.875rem", color: "#FFD700" }}>❦</span>
          <div className="grandparents-divider-line-r" />
        </motion.div>

        {/* 2–3 Short Emotional Lines */}
        <motion.div variants={itemVariants} className="parents-message">
          
          <p className="parents-message-sub">
            Your presence will make{" "}
            <span className="grandparents-name-highlight">Pranav Krishnaa</span>
            &apos;s special day even more beautiful.
          </p>
        </motion.div>

        {/* Existing Entry Button */}
        <motion.div
          variants={itemVariants}
          className="grandparents-gate-cta-wrap"
        >
          <Link href="/gate" className="grandparents-gate-cta">
            <span>✦</span>
            <span>Enter Birthday Party Gate</span>
            <span>→</span>
          </Link>
        </motion.div>
      </motion.div>
    </section>
  );
}
