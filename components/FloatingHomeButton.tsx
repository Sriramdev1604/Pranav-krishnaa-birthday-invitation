"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  HomeIcon,
  MenuIcon,
  Volume2Icon,
  VolumeXIcon,
  XIcon,
} from "./Icons";

interface FloatingHomeButtonProps {
  visible?: boolean;
  isMuted?: boolean;
  onToggleMute?: () => void;
}

export default function FloatingHomeButton({
  visible = true,
  isMuted = false,
  onToggleMute,
}: FloatingHomeButtonProps) {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isModalOpen && !isMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsModalOpen(false);
        setIsMenuOpen(false);
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (
        isMenuOpen &&
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isModalOpen, isMenuOpen]);

  const handleConfirmYes = () => {
    setIsModalOpen(false);
    setIsMenuOpen(false);
    router.push("/");
  };

  const handleHomeClick = () => {
    setIsMenuOpen(false);
    setIsModalOpen(true);
  };

  const handleMuteClick = () => {
    onToggleMute?.();
  };

  if (!visible) return null;

  return (
    <>
      <div ref={menuContainerRef} className="floating-menu-container">
        {/* Drop-up Menu Items */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              key="floating-dropup"
              initial={{ opacity: 0, y: 12, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.85 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="floating-dropup-list"
              role="menu"
              aria-label="Celebration quick actions"
            >
              {/* Mute / Unmute Background Music */}
              <motion.button
                type="button"
                role="menuitem"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                onClick={handleMuteClick}
                aria-label={
                  isMuted ? "Unmute background music" : "Mute background music"
                }
                title={isMuted ? "Unmute Music" : "Mute Music"}
                className={`floating-dropup-btn ${
                  isMuted ? "floating-dropup-btn-muted" : ""
                }`}
              >
                {isMuted ? (
                  <VolumeXIcon size={20} />
                ) : (
                  <Volume2Icon size={20} />
                )}
              </motion.button>

              {/* Go to Homepage */}
              <motion.button
                type="button"
                role="menuitem"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                onClick={handleHomeClick}
                aria-label="Go to homepage"
                title="Back to Homepage"
                className="floating-dropup-btn"
              >
                <HomeIcon size={20} />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hamburger Menu Trigger Button */}
        <motion.button
          type="button"
          initial={{ opacity: 0, scale: 0.7, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3, ease: "easeOut" }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => setIsMenuOpen((prev) => !prev)}
          aria-expanded={isMenuOpen}
          aria-haspopup="menu"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          title={isMenuOpen ? "Close Menu" : "Menu"}
          className="floating-home-btn"
        >
          {isMenuOpen ? <XIcon size={21} /> : <MenuIcon size={21} />}
        </motion.button>
      </div>

      {/* Homepage Confirmation Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            key="home-confirm-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setIsModalOpen(false)}
            className="home-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="home-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 10 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="home-modal-card"
            >
              <div className="home-modal-icon-wrap" aria-hidden="true">
                <HomeIcon size={24} />
              </div>

              <h3 id="home-modal-title" className="home-modal-title">
                Are you sure you want to go to the homepage?
              </h3>

              <div className="home-modal-actions">
                <button
                  type="button"
                  onClick={handleConfirmYes}
                  className="home-modal-btn-yes"
                >
                  YES
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="home-modal-btn-no"
                >
                  NO
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
