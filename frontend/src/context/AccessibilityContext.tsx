import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { apiFetch, apiFetchBlob } from "../api";

interface AccessibilityState {
  language: string;
  setLanguage: (language: string) => void;
  speechSpeed: number;
  textSize: "small" | "medium" | "large" | "xlarge";
  highContrast: boolean;
  preferredVoice: string;
  prepareSpeech: (text: string) => void;
  isPreparingSpeech: boolean;
  updateSettings: (partial: Partial<Omit<AccessibilityState, "updateSettings" | "speak" | "prepareSpeech" | "stopSpeech" | "pauseSpeech" | "resumeSpeech" | "isSpeaking" | "isPaused" | "isPreparingSpeech" | "announcement" | "announce">>) => Promise<void>;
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
  const [language, setLanguageState] = useState<string>(() => localStorage.getItem("ee_language") || "pidgin");
  const setLanguage = (value: string) => { setLanguageState(value); localStorage.setItem("ee_language", value); };
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const localizedAudio = useRef(new Map<string, Blob>());
  const speechRequests = useRef(new Map<string, Promise<Blob | null>>());
  const audioElement = useRef<HTMLAudioElement | null>(null);
  const audioObjectUrl = useRef<string | null>(null);
  const [isPreparingSpeech, setIsPreparingSpeech] = useState(false);
  const speechRequestCount = useRef(0);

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

  const prepareSpeech = (text: string) => {
    if (language === "english") return;
    const cacheKey = `${language}:${text}`;
    if (localizedAudio.current.has(cacheKey) || speechRequests.current.has(cacheKey)) return;
    speechRequestCount.current += 1;
    setIsPreparingSpeech(true);
    const request = apiFetchBlob("/api/audio/synthesize", {
      method: "POST",
      body: JSON.stringify({ text, language }),
    }).then((result) => {
      localizedAudio.current.set(cacheKey, result);
      if (localizedAudio.current.size > 6) {
        const oldestKey = localizedAudio.current.keys().next().value;
        if (oldestKey) localizedAudio.current.delete(oldestKey);
      }
      return result;
    }).catch((error: any) => {
      announce(`The ${language} voice is unavailable right now. ${error.message || ""}`);
      return null;
    }).finally(() => {
      speechRequests.current.delete(cacheKey);
      speechRequestCount.current = Math.max(0, speechRequestCount.current - 1);
      setIsPreparingSpeech(speechRequestCount.current > 0);
    });
    speechRequests.current.set(cacheKey, request);
  };

  const speak = (text: string) => {
    if (language !== "english") {
      const cacheKey = `${language}:${text}`;
      const prepared = localizedAudio.current.get(cacheKey);
      if (prepared) {
        window.speechSynthesis?.cancel();
        audioElement.current?.pause();
        if (audioObjectUrl.current) URL.revokeObjectURL(audioObjectUrl.current);
        const url = URL.createObjectURL(prepared);
        audioObjectUrl.current = url;
        const player = new Audio(url);
        audioElement.current = player;
        player.playbackRate = speechSpeed;
        player.onplay = () => { setIsSpeaking(true); setIsPaused(false); };
        player.onpause = () => { if (!player.ended) setIsPaused(true); };
        player.onended = () => { setIsSpeaking(false); setIsPaused(false); };
        player.onerror = () => { setIsSpeaking(false); setIsPaused(false); announce("The selected-language audio could not be played. Please press Play to try again."); };
        void player.play().catch(() => {
          setIsSpeaking(false);
          announce("Your browser blocked audio playback. Press Play again to allow audio.");
        });
        return;
      }
      prepareSpeech(text);
      if (!("speechSynthesis" in window)) {
        announce(`Preparing ${language} audio. Press Play again when preparation is complete.`);
        return;
      }
      // Keep immediate feedback available while the selected-language audio is prepared.
      announce(`Preparing ${language} audio. Playing English temporarily; press Play again to hear ${language}.`);
      window.speechSynthesis.cancel();
      const fallbackUtterance = new SpeechSynthesisUtterance(text);
      fallbackUtterance.lang = "en-NG";
      fallbackUtterance.rate = speechSpeed;
      fallbackUtterance.onstart = () => { setIsSpeaking(true); setIsPaused(false); };
      fallbackUtterance.onend = () => { setIsSpeaking(false); setIsPaused(false); };
      fallbackUtterance.onerror = (event) => {
        setIsSpeaking(false);
        setIsPaused(false);
        if (event.error !== "canceled") announce(`Audio playback failed: ${event.error || "the browser could not start speech"}.`);
      };
      window.speechSynthesis.speak(fallbackUtterance);
      return;
    }
    if (!("speechSynthesis" in window)) {
      announce("Text-to-speech is not supported in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-NG";
    utterance.rate = speechSpeed;
    utterance.onstart = () => { setIsSpeaking(true); setIsPaused(false); };
    utterance.onend = () => { setIsSpeaking(false); setIsPaused(false); };
    utterance.onerror = (event) => {
      setIsSpeaking(false);
      setIsPaused(false);
      if (event.error !== "canceled") announce(`Audio playback failed: ${event.error || "the browser could not start speech"}.`);
    };
    window.speechSynthesis.speak(utterance);
  };

  const pauseSpeech = () => {
    if (audioElement.current && !audioElement.current.paused) {
      audioElement.current.pause();
      return;
    }
    if ("speechSynthesis" in window && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  const resumeSpeech = () => {
    if (audioElement.current?.paused) {
      void audioElement.current.play();
      setIsPaused(false);
      return;
    }
    if ("speechSynthesis" in window && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  };

  const stopSpeech = () => {
    audioElement.current?.pause();
    if (audioElement.current) audioElement.current.currentTime = 0;
    if (audioObjectUrl.current) URL.revokeObjectURL(audioObjectUrl.current);
    audioObjectUrl.current = null;
    audioElement.current = null;
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsPaused(false);
  };

  return (
    <AccessibilityContext.Provider
      value={{
        speechSpeed,
        language,
        setLanguage,
        textSize,
        highContrast,
        preferredVoice,
        prepareSpeech,
        isPreparingSpeech,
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
