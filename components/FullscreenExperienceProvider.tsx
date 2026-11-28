"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export type ExperienceState =
  | "awaiting-fullscreen"
  | "entering-fullscreen"
  | "playing-conversation"
  | "playing-video"
  | "video-completed"
  | "showing-grandparents"
  | "fullscreen-exited";

export type ExperienceStage =
  | "playing-conversation"
  | "playing-video"
  | "video-completed"
  | "showing-grandparents";

interface FullscreenExperienceContextValue {
  /** High-level state of the fullscreen experience */
  experienceState: ExperienceState;
  /** Underlying invitation progress stage preserved across fullscreen exits */
  currentStage: ExperienceStage;
  /** True only when document.fullscreenElement is confirmed active */
  isFullscreen: boolean;
  /** True when the browser supports the Fullscreen API */
  isFullscreenSupported: boolean;
  /** True once fullscreen has been entered at least once */
  hasStarted: boolean;
  /** True when the experience must be paused (before entry or after exiting fullscreen) */
  isPaused: boolean;
  /** True when the initial blurred entry overlay should be shown */
  showEntryOverlay: boolean;
  /** True when the friendly re-entry overlay should be shown after exiting fullscreen */
  showExitOverlay: boolean;
  /** True if the last fullscreen request failed or was denied */
  fullscreenError: boolean;
  /** Request fullscreen from a direct user gesture */
  enterFullscreen: () => Promise<void>;
  /** Advance the underlying experience stage (ignored if paused) */
  setStage: (stage: ExperienceStage) => void;
}

const FullscreenExperienceContext =
  createContext<FullscreenExperienceContextValue | null>(null);

function getFullscreenElement(): Element | null {
  if (typeof document === "undefined") return null;
  const doc = document as Document & {
    webkitFullscreenElement?: Element | null;
  };
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

function checkFullscreenSupport(): boolean {
  if (typeof document === "undefined") return true;
  const el = document.documentElement as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
  };
  const doc = document as Document & {
    webkitFullscreenEnabled?: boolean;
  };
  const hasMethod =
    typeof el.requestFullscreen === "function" ||
    typeof el.webkitRequestFullscreen === "function";
  const enabled =
    doc.fullscreenEnabled !== false && doc.webkitFullscreenEnabled !== false;
  return hasMethod && enabled;
}

const subscribeNoop = () => () => {};

export function FullscreenExperienceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [experienceState, setExperienceState] =
    useState<ExperienceState>("awaiting-fullscreen");
  const [currentStage, setCurrentStage] =
    useState<ExperienceStage>("playing-conversation");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const isFullscreenSupported = useSyncExternalStore(
    subscribeNoop,
    checkFullscreenSupport,
    () => true
  );
  const [hasStarted, setHasStarted] = useState(false);
  const [fullscreenError, setFullscreenError] = useState(false);

  const hasStartedRef = useRef(false);
  const currentStageRef = useRef<ExperienceStage>("playing-conversation");
  const savedScrollYRef = useRef(0);
  const isRequestingRef = useRef(false);

  // Keep refs synchronized for event listeners
  useEffect(() => {
    hasStartedRef.current = hasStarted;
  }, [hasStarted]);

  useEffect(() => {
    currentStageRef.current = currentStage;
  }, [currentStage]);

  // Sync if browser was already in fullscreen on mount
  useEffect(() => {
    if (!getFullscreenElement()) return;
    queueMicrotask(() => {
      if (getFullscreenElement()) {
        setIsFullscreen(true);
        setHasStarted(true);
        hasStartedRef.current = true;
        setExperienceState(currentStageRef.current);
      }
    });
  }, []);

  // Strict fullscreen monitoring via fullscreenchange
  useEffect(() => {
    const handleFullscreenChange = () => {
      const active = Boolean(getFullscreenElement());
      setIsFullscreen(active);

      if (active) {
        setFullscreenError(false);
        isRequestingRef.current = false;

        if (!hasStartedRef.current) {
          setHasStarted(true);
          hasStartedRef.current = true;
          currentStageRef.current = "playing-conversation";
          setCurrentStage("playing-conversation");
          setExperienceState("playing-conversation");
        } else {
          // Resume from exact preserved stage
          setExperienceState(currentStageRef.current);

          // Restore scroll position if user was in section 2 or had scrolled
          if (savedScrollYRef.current > 0 && typeof window !== "undefined") {
            const targetY = savedScrollYRef.current;
            requestAnimationFrame(() => {
              window.scrollTo({ top: targetY, behavior: "instant" as ScrollBehavior });
            });
          }
        }
      } else {
        isRequestingRef.current = false;

        if (hasStartedRef.current) {
          // Save scroll position before locking scroll
          if (typeof window !== "undefined") {
            savedScrollYRef.current = window.scrollY;
          }
          setExperienceState("fullscreen-exited");
        } else {
          setExperienceState("awaiting-fullscreen");
        }
      }
    };

    const handleFullscreenError = () => {
      isRequestingRef.current = false;
      setFullscreenError(true);
      setIsFullscreen(false);
      setExperienceState(
        hasStartedRef.current ? "fullscreen-exited" : "awaiting-fullscreen"
      );
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("fullscreenerror", handleFullscreenError);
    document.addEventListener("webkitfullscreenerror", handleFullscreenError);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange
      );
      document.removeEventListener("fullscreenerror", handleFullscreenError);
      document.removeEventListener(
        "webkitfullscreenerror",
        handleFullscreenError
      );
    };
  }, []);

  // Request fullscreen directly inside user click/tap handler
  const enterFullscreen = useCallback(async () => {
    if (isRequestingRef.current) return;

    if (!checkFullscreenSupport()) {
      setFullscreenError(true);
      return;
    }

    // If already in fullscreen, just confirm state
    if (getFullscreenElement()) {
      setIsFullscreen(true);
      setFullscreenError(false);
      if (!hasStartedRef.current) {
        setHasStarted(true);
        hasStartedRef.current = true;
      }
      setExperienceState(currentStageRef.current);
      return;
    }

    isRequestingRef.current = true;
    setFullscreenError(false);
    setExperienceState("entering-fullscreen");

    try {
      const el = document.documentElement as HTMLElement & {
        webkitRequestFullscreen?: () => Promise<void> | void;
      };

      if (typeof el.requestFullscreen === "function") {
        await el.requestFullscreen();
      } else if (typeof el.webkitRequestFullscreen === "function") {
        await el.webkitRequestFullscreen();
      } else {
        throw new Error("Fullscreen API not supported");
      }

      // Verify fullscreen is actually active before confirming
      const confirmed = Boolean(getFullscreenElement());
      if (!confirmed) {
        setFullscreenError(true);
        setExperienceState(
          hasStartedRef.current ? "fullscreen-exited" : "awaiting-fullscreen"
        );
      }
    } catch {
      setFullscreenError(true);
      setIsFullscreen(false);
      setExperienceState(
        hasStartedRef.current ? "fullscreen-exited" : "awaiting-fullscreen"
      );
    } finally {
      isRequestingRef.current = false;
    }
  }, []);

  const setStage = useCallback((stage: ExperienceStage) => {
    currentStageRef.current = stage;
    setCurrentStage(stage);
    if (Boolean(getFullscreenElement())) {
      setExperienceState(stage);
    }
  }, []);

  const isPaused = !isFullscreen || !hasStarted;
  const showEntryOverlay = !hasStarted && !isFullscreen;
  const showExitOverlay = hasStarted && !isFullscreen;

  const value = useMemo<FullscreenExperienceContextValue>(
    () => ({
      experienceState,
      currentStage,
      isFullscreen,
      isFullscreenSupported,
      hasStarted,
      isPaused,
      showEntryOverlay,
      showExitOverlay,
      fullscreenError,
      enterFullscreen,
      setStage,
    }),
    [
      experienceState,
      currentStage,
      isFullscreen,
      isFullscreenSupported,
      hasStarted,
      isPaused,
      showEntryOverlay,
      showExitOverlay,
      fullscreenError,
      enterFullscreen,
      setStage,
    ]
  );

  return (
    <FullscreenExperienceContext.Provider value={value}>
      {children}
    </FullscreenExperienceContext.Provider>
  );
}

export function useFullscreenExperience(): FullscreenExperienceContextValue {
  const ctx = useContext(FullscreenExperienceContext);
  if (!ctx) {
    throw new Error(
      "useFullscreenExperience must be used within a FullscreenExperienceProvider"
    );
  }
  return ctx;
}
