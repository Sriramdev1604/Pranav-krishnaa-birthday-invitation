"use client";

import React, { useEffect, useRef } from "react";

interface BirthdayFireworksProps {
  isPaused?: boolean;
  active?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
  twinkle: boolean;
  prevX: number;
  prevY: number;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  side: "left" | "right";
}

const CELEBRATION_COLORS = [
  "#FFD700", // Royal Gold
  "#FFA726", // Marigold
  "#FF4D8D", // Festive Rose
  "#38BDF8", // Sky Sparkle
  "#4ADE80", // Emerald Spark
  "#C084FC", // Royal Lavender
  "#FFF8E7", // Warm Cream
  "#FB7185", // Coral Pink
];

const MAX_PARTICLES = 260;

export default function BirthdayFireworks({
  isPaused = false,
  active = true,
}: BirthdayFireworksProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId = 0;
    let width = 0;
    let height = 0;
    const particles: Particle[] = [];
    const rockets: Rocket[] = [];

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(resizeCanvas)
        : null;
    if (resizeObserver && canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }
    window.addEventListener("resize", resizeCanvas);

    const randomColor = () =>
      CELEBRATION_COLORS[
        Math.floor(Math.random() * CELEBRATION_COLORS.length)
      ];

    const createBurst = (x: number, y: number, primaryColor: string) => {
      if (particles.length >= MAX_PARTICLES) return;

      const count = width < 640 ? 24 : 34;
      const secondaryColor = randomColor();

      for (let i = 0; i < count; i++) {
        if (particles.length >= MAX_PARTICLES) break;
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = (width < 640 ? 1.8 : 2.4) + Math.random() * 3.4;
        const color = i % 3 === 0 ? secondaryColor : primaryColor;

        particles.push({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.013 + Math.random() * 0.012,
          size: 1.6 + Math.random() * 2.1,
          color,
          twinkle: Math.random() > 0.45,
        });
      }
    };

    const launchSideCracker = (side: "left" | "right") => {
      if (width <= 0 || height <= 0) return;

      // Keep origins strictly in the left and right side zones
      const sideMargin = width < 640 ? 0.16 : 0.19;
      const minX = side === "left" ? width * 0.04 : width * (1 - sideMargin);
      const maxX = side === "left" ? width * sideMargin : width * 0.96;
      const startX = minX + Math.random() * (maxX - minX);
      const startY = height * (0.78 + Math.random() * 0.16);
      const targetY = height * (0.16 + Math.random() * 0.44);

      const driftX =
        side === "left"
          ? 0.25 + Math.random() * 0.65
          : -(0.25 + Math.random() * 0.65);

      rockets.push({
        x: startX,
        y: startY,
        vx: driftX,
        vy: -(5.2 + Math.random() * 2.6),
        targetY,
        color: randomColor(),
        side,
      });
    };

    // Initial staggered bursts on both sides so celebration starts immediately
    if (!isPaused) {
      launchSideCracker("left");
      launchSideCracker("right");
    }

    let lastLeftLaunch = performance.now();
    let lastRightLaunch = performance.now() - 450;
    let nextLeftDelay = 900 + Math.random() * 700;
    let nextRightDelay = 950 + Math.random() * 750;

    const render = (now: number) => {
      animationFrameId = requestAnimationFrame(render);

      if (isPaused) {
        return;
      }

      // Fade previous frame gently for smooth trails without covering background
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      // Naturally varying continuous launches from left and right sides
      if (now - lastLeftLaunch >= nextLeftDelay) {
        launchSideCracker("left");
        lastLeftLaunch = now;
        nextLeftDelay = 850 + Math.random() * 950;
      }

      if (now - lastRightLaunch >= nextRightDelay) {
        launchSideCracker("right");
        lastRightLaunch = now;
        nextRightDelay = 850 + Math.random() * 950;
      }

      // Update and draw rising rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        const prevX = r.x;
        const prevY = r.y;

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.045; // subtle gravity

        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(r.x, r.y);
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.2;
        ctx.stroke();

        if (r.y <= r.targetY || r.vy >= -0.8) {
          createBurst(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      // Update and draw burst sparks
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.prevX = p.x;
        p.prevY = p.y;

        p.vx *= 0.965;
        p.vy *= 0.965;
        p.vy += 0.055; // gravity arc
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0.02) {
          particles.splice(i, 1);
          continue;
        }

        const flicker = p.twinkle ? 0.65 + Math.random() * 0.35 : 1;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha * flicker);

        // Spark trail
        ctx.beginPath();
        ctx.moveTo(p.prevX, p.prevY);
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.lineCap = "round";
        ctx.stroke();

        // Bright spark head
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.75, 0, Math.PI * 2);
        ctx.fillStyle = "#FFF8E7";
        ctx.fill();

        ctx.restore();
      }
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resizeCanvas);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, [isPaused, active]);

  return (
    <canvas
      ref={canvasRef}
      className="birthday-fireworks-canvas"
      aria-hidden="true"
    />
  );
}
