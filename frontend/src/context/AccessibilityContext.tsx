import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { apiFetch } from "../api";

interface AccessibilityState {
  language: string;
  setLanguage: (language: string) => void;
  speechSpeed: number;
  textSize: "small" | "medium" | "large" | "xlarge";
  highContrast: boolean;
  preferredVoice: string;
  prepareSpeech: (text: string) => void;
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
  const [language, setLanguageState] = useState<string>(() => localStorage.getItem("ee_language") || "pidgin");
  const setLanguage = (value: string) => { setLanguageState(value); localStorage.setItem("ee_language", value); };
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const translatedSpeech = useRef(new Map<string, string>());
  const speechTranslationsInFlight = useRef(new Map<string, Promise<string>>());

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
    if (translatedSpeech.current.has(cacheKey) || speechTranslationsInFlight.current.has(cacheKey)) return;
    const request = apiFetch("/api/ai/translate-text", {
      method: "POST",
      body: JSON.stringify({ text, language }),
    }).then((result) => {
      translatedSpeech.current.set(cacheKey, result.translated_text);
      return result.translated_text as string;
    }).catch((error: any) => {
      announce(`Translation is unavailable. Audio will play in English. ${error.message || ""}`);
      return "";
    }).finally(() => speechTranslationsInFlight.current.delete(cacheKey));
    speechTranslationsInFlight.current.set(cacheKey, request);
  };

  const speak = (text: string) => {
    if (!("speechSynthesis" in window)) {
      announce("Text-to-speech is not supported in this browser.");
      return;
    }
    const voiceLanguage: Record<string, string> = { pidgin: "en-NG", hausa: "ha-NG", yoruba: "yo-NG", igbo: "ig-NG" };
    const locale = voiceLanguage[language] || "en-NG";
    let playbackLocale = locale;
    let spokenText = text;
    if (language !== "english") {
      const cacheKey = `${language}:${text}`;
      spokenText = translatedSpeech.current.get(cacheKey) || "";
      if (!spokenText) {
        // Start speech during the button click so browser user-activation rules do not block audio.
        prepareSpeech(text);
        spokenText = text;
        playbackLocale = "en-NG";
        announce("Playing in English while the selected-language audio prepares. Press Play again to hear the translation.");
      }
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = playbackLocale;
    utterance.rate = speechSpeed;
    const voices = window.speechSynthesis.getVoices();
    const nativeVoice = voices.find((voice) => voice.lang.toLowerCase().startsWith(locale.slice(0, 2)));
    const savedVoice = preferredVoice !== "default" ? voices.find((voice) => voice.name === preferredVoice && voice.lang.toLowerCase().startsWith(locale.slice(0, 2))) : undefined;
    if (savedVoice || nativeVoice) utterance.voice = savedVoice || nativeVoice || null;
    utterance.onstart = () => { setIsSpeaking(true); setIsPaused(false); };
    utterance.onend = () => { setIsSpeaking(false); setIsPaused(false); };
    utterance.onerror = (event) => {
      setIsSpeaking(false);
      setIsPaused(false);
      if (event.error !== "canceled") announce(`Audio playback failed: ${event.error || "the browser could not start speech"}. Try another browser or check its sound settings.`);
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
        language,
        setLanguage,
        textSize,
        highContrast,
        preferredVoice,
        prepareSpeech,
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
