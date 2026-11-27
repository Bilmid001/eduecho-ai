import React, { useEffect } from "react";
import { Play, Pause, RotateCcw, Square, Volume2 } from "lucide-react";
import { useAccessibility } from "../context/AccessibilityContext";

interface AudioPlayerProps {
  title: string;
  script: string;
}

export const AudioPlayerBar: React.FC<AudioPlayerProps> = ({ title, script }) => {
  const { speak, prepareSpeech, pauseSpeech, resumeSpeech, stopSpeech, isSpeaking, isPaused, isPreparingSpeech, language, speechSpeed, updateSettings } = useAccessibility();

  useEffect(() => {
    prepareSpeech(script);
  }, [prepareSpeech, script]);

  return (
    <section
      aria-label={`Audio Lesson Controls for ${title}`}
      className="hc-card bg-navy-900 text-white rounded-2xl p-5 shadow-md border border-navy-700"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-softCyan text-navy-900">
            <Volume2 className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-softCyan font-bold">Spoken Audio Lesson</p>
            <h3 className="font-bold text-base">{title}</h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isSpeaking && !isPaused && (
            <button
              type="button"
              onClick={() => speak(script)}
              disabled={isPreparingSpeech}
              className="hc-btn-primary flex items-center gap-2 px-4 py-2.5 rounded-xl bg-softCyan text-navy-900 font-bold text-sm hover:bg-cyan-300 disabled:cursor-wait disabled:opacity-60"
            >
              {isPreparingSpeech ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-navy-900 border-r-transparent" aria-hidden="true" /> : <Play className="w-4 h-4" aria-hidden="true" />}
              {isPreparingSpeech ? `Preparing ${language} voice…` : "Play Audio"}
            </button>
          )}

          {isSpeaking && !isPaused && (
            <button
              type="button"
              onClick={pauseSpeech}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 text-navy-900 font-bold text-sm"
            >
              <Pause className="w-4 h-4" aria-hidden="true" />
              Pause
            </button>
          )}

          {isPaused && (
            <button
              type="button"
              onClick={resumeSpeech}
              className="hc-btn-primary flex items-center gap-2 px-4 py-2.5 rounded-xl bg-softCyan text-navy-900 font-bold text-sm"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              Resume
            </button>
          )}

          <button
            type="button"
            onClick={() => speak(script)}
            disabled={isPreparingSpeech}
            aria-label="Replay audio from beginning"
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-navy-800 border border-slate-600 hover:border-softCyan text-sm font-semibold disabled:cursor-wait disabled:opacity-60"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Replay
          </button>

          {(isSpeaking || isPaused) && (
            <button
              type="button"
              onClick={stopSpeech}
              aria-label="Stop audio playback"
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold"
            >
              <Square className="w-4 h-4" aria-hidden="true" />
              Stop
            </button>
          )}

          <label className="flex items-center gap-2 ml-2 text-xs font-semibold">
            <span>Speed:</span>
            <select
              aria-label="Audio playback speed"
              value={speechSpeed}
              onChange={(e) => updateSettings({ speechSpeed: parseFloat(e.target.value) })}
              className="bg-navy-800 border border-slate-600 rounded-lg px-2.5 py-2 text-white font-bold"
            >
              <option value={0.75}>0.75x</option>
              <option value={1}>1.0x</option>
              <option value={1.25}>1.25x</option>
              <option value={1.5}>1.5x</option>
              <option value={1.75}>1.75x</option>
            </select>
          </label>
        </div>
      </div>
    </section>
  );
};
