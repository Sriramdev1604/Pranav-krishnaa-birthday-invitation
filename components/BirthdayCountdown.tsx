"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const TARGET_TIMESTAMP_MS = Date.parse("2026-12-12T18:00:00+05:30");

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isCelebrationTime: boolean;
}

function calculateTimeLeft(): TimeLeft {
  const diff = TARGET_TIMESTAMP_MS - Date.now();
  if (diff <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isCelebrationTime: true,
    };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
    isCelebrationTime: false,
  };
}

function padTwo(value: number): string {
  return String(value).padStart(2, "0");
}

interface BirthdayCountdownProps {
  visible?: boolean;
}

export default function BirthdayCountdown({
  visible = true,
}: BirthdayCountdownProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const update = () => {
      setTimeLeft(calculateTimeLeft());
    };
    update();
    const intervalId = setInterval(update, 1000);
    return () => clearInterval(intervalId);
  }, []);

  if (!visible) return null;

  const units = [
    { label: "Days", value: timeLeft ? padTwo(timeLeft.days) : "--" },
    { label: "Hrs", value: timeLeft ? padTwo(timeLeft.hours) : "--" },
    { label: "Min", value: timeLeft ? padTwo(timeLeft.minutes) : "--" },
    { label: "Sec", value: timeLeft ? padTwo(timeLeft.seconds) : "--" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      className="countdown-fixed-bar"
      aria-label="Countdown to Pranav Krishnaa's First Birthday"
    >
      <div className="countdown-bar-inner">
        {timeLeft?.isCelebrationTime ? (
          <div className="countdown-celebration-banner">
            <span className="countdown-celebration-text">
              ✦ It&apos;s Pranav Krishnaa&apos;s First Birthday Celebration! ✦
            </span>
          </div>
        ) : (
          <>
            <div className="countdown-grid">
              {units.map((unit) => (
                <div key={unit.label} className="countdown-card">
                  <div className="countdown-value-wrap">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={unit.value}
                        initial={{ opacity: 0.4, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0.4, y: 5 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="countdown-value"
                      >
                        {unit.value}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                  <span className="countdown-label">{unit.label}</span>
                </div>
              ))}
            </div>
            <p className="countdown-date-note">
              12 Dec 2026 • 6:00 PM IST
            </p>
          </>
        )}
      </div>
    </motion.div>
  );
}
