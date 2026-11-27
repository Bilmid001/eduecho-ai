import React, { createContext, useContext, useState, useEffect } from "react";
import { apiFetch } from "../api";

interface AccessibilityState {
  speechSpeed: number;
  textSize: "small" | "medium" | "large" | "xlarge";
  highContrast: boolean;
  preferredVoice: string;
  updateSettings: (partial: Partial<Omit<AccessibilityState, "updateSettings" | "speak" | "stopSpeech" | "pauseSpeech" | "resumeSpeech" | "isSpeaking" | "isPaused" | "announcement" | "announce">>) => Promise<void>;
  speak: (text: string) => void;
  stopSpeech: () => void;
  pauseSpeech: () => void;
  resumeSpeech: () => void;
  isSpeaking: boolean;
  isPaused: boolean;
  announcement: string;
  announce: (msg: string) => void;
}

const AccessibilityContext = createContext<AccessibilityState | null>(null);

const FONT_MAP = {
  small: "15px",
  medium: "17px",
  large: "20px",
  xlarge: "23px",
};

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [speechSpeed, setSpeechSpeed] = useState<number>(() => Number(localStorage.getItem("ee_speed")) || 1.0);
  const [textSize, setTextSize] = useState<"small" | "medium" | "large" | "xlarge">(() => (localStorage.getItem("ee_textSize") as any) || "medium");
  const [highContrast, setHighContrast] = useState<boolean>(() => localStorage.getItem("ee_hc") === "true");
  const [preferredVoice, setPreferredVoice] = useState<string>(() => localStorage.getItem("ee_voice") || "default");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    document.documentElement.style.setProperty("--base-font-size", FONT_MAP[textSize] || "17px");
    localStorage.setItem("ee_textSize", textSize);
  }, [textSize]);

  useEffect(() => {
    if (highContrast) {
      document.body.classList.add("high-contrast");
    } else {
      document.body.classList.remove("high-contrast");
    }
    localStorage.setItem("ee_hc", String(highContrast));
  }, [highContrast]);

  useEffect(() => {
    localStorage.setItem("ee_speed", String(speechSpeed));
  }, [speechSpeed]);

  const announce = (msg: string) => {
    setAnnouncement("");
    setTimeout(() => setAnnouncement(msg), 50);
  };

  const updateSettings = async (partial: any) => {
    if (partial.speechSpeed !== undefined) setSpeechSpeed(partial.speechSpeed);
    if (partial.textSize !== undefined) setTextSize(partial.textSize);
    if (partial.highContrast !== undefined) setHighContrast(partial.highContrast);
    if (partial.preferredVoice !== undefined) {
      setPreferredVoice(partial.preferredVoice);
      localStorage.setItem("ee_voice", partial.preferredVoice);
    }

    if (localStorage.getItem("eduecho_token")) {
      try {
        await apiFetch("/api/users/preferences", {
          method: "PUT",
          body: JSON.stringify({
            speech_speed: partial.speechSpeed ?? speechSpeed,
            text_size: partial.textSize ?? textSize,
            high_contrast: partial.highContrast ?? highContrast,
            preferred_voice: partial.preferredVoice ?? preferredVoice,
          }),
        });
      } catch {
        // Local persistence still succeeds offline
      }
    }
    announce("Accessibility preferences updated.");
  };

  const speak = (text: string) => {
    if (!("speechSynthesis" in window)) {
      announce("Text-to-speech is not supported in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = speechSpeed;
    const voices = window.speechSynthesis.getVoices();
    if (preferredVoice !== "default") {
      const match = voices.find((v) => v.name === preferredVoice);
      if (match) utterance.voice = match;
    }
    utterance.onstart = () => {
      setIsSpeaking(true);
      setIsPaused(false);
    };
    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };
    window.speechSynthesis.speak(utterance);
  };

  const pauseSpeech = () => {
    if ("speechSynthesis" in window && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  const resumeSpeech = () => {
    if ("speechSynthesis" in window && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  };

  const stopSpeech = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setIsPaused(false);
    }
  };

  return (
    <AccessibilityContext.Provider
      value={{
        speechSpeed,
        textSize,
        highContrast,
        preferredVoice,
        updateSettings,
        speak,
        stopSpeech,
        pauseSpeech,
        resumeSpeech,
        isSpeaking,
        isPaused,
        announcement,
        announce,
      }}
    >
      {/* ARIA Live Region for Screen Reader Status Updates */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </div>
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) throw new Error("useAccessibility must be used within AccessibilityProvider");
  return ctx;
};
