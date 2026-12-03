"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";

export default function SisterBrotherSection() {
  return (
    <section
      className="siblings-section"
      aria-labelledby="siblings-section-heading"
    >
      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        className="siblings-container"
      >
        <div className="siblings-header">
          <div className="birthday-ornament-row" aria-hidden="true">
            <span className="birthday-ornament-line-l" />
            <span className="birthday-ornament-star">❦</span>
            <span className="birthday-ornament-line-r" />
          </div>
          <h2 id="siblings-section-heading" className="siblings-title">
            Welcome You All To Our Family Party
          </h2>
          <p className="siblings-subtitle">
            Your presence and joining us on this joyous occasion is our greatest
            pleasure
          </p>
        </div>

        {/* Devotional Birthday Frame preserving original aspect ratio without cropping */}
        <div className="siblings-frame-wrap">
          <div className="siblings-ambient-glow" aria-hidden="true" />
          <div className="siblings-frame-border">
            <span className="corner-accent corner-tl" aria-hidden="true" />
            <span className="corner-accent corner-tr" aria-hidden="true" />
            <span className="corner-accent corner-bl" aria-hidden="true" />
            <span className="corner-accent corner-br" aria-hidden="true" />

            <div className="siblings-image-inner">
              <Image
                src="/sisandbro.png"
                alt="Sister and Brother - Pranav Krishnaa"
                width={900}
                height={1100}
                sizes="(max-width: 640px) 88vw, 440px"
                className="siblings-image"
              />
            </div>
          </div>
        </div>

        <p className="siblings-closing-note">
          ✦ Your presence is our greatest pleasure &amp; blessing ✦
        </p>
      </motion.div>
    </section>
  );
}
