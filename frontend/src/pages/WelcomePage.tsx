import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Loader2, Volume2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useAccessibility } from "../context/AccessibilityContext";

export const WelcomePage: React.FC = () => {
  const { user } = useAuth();
  const { speak, prepareSpeech, isPreparingSpeech, language } = useAccessibility();
  const navigate = useNavigate();
  const welcomeText = `Welcome to EduEcho AI, ${user?.full_name?.split(" ")[0] || "learner"}. Your learning space is ready. Select continue to open your ${user?.role === "admin" ? "admin" : "student"} workspace.`;

  useEffect(() => {
    prepareSpeech(welcomeText);
  }, [language, welcomeText]);

  return <section className="mx-auto flex max-w-5xl flex-col items-center gap-8 px-5 py-12 text-center sm:py-16" aria-labelledby="welcome-heading">
    <img src="/logo.jpeg" alt="EduEcho AI logo" className="h-32 w-32 rounded-[2rem] object-cover shadow-lg" />
    <div className="max-w-3xl space-y-4">
      <p className="font-bold uppercase tracking-[0.18em] text-brandPurple">Your accessible learning space</p>
      <h1 id="welcome-heading" className="text-3xl font-extrabold leading-tight text-navy-900 sm:text-5xl">Welcome to EduEcho AI, {user?.full_name?.split(" ")[0] || "learner"}</h1>
      <p className="text-lg leading-relaxed text-slate-700">Listen to lessons, explore clear explanations, and learn in the language that works for you.</p>
    </div>
    <div className="flex w-full max-w-xl flex-col gap-3 sm:flex-row sm:justify-center">
      <button type="button" onClick={() => speak(welcomeText)} disabled={isPreparingSpeech} className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border-2 border-navy-900 bg-white px-6 py-3 font-bold text-navy-900 disabled:cursor-wait disabled:opacity-60">
        {isPreparingSpeech ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true"/> : <Volume2 className="h-5 w-5" aria-hidden="true"/>}
        {isPreparingSpeech ? `Preparing ${language} welcome audio…` : "Hear welcome"}
      </button>
      <button type="button" onClick={() => navigate(user?.role === "admin" ? "/admin" : "/dashboard", { replace: true })} className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-brandPurple px-6 py-3 font-bold text-white hover:bg-purple-800">
        Continue to {user?.role === "admin" ? "admin" : "student"} workspace <ArrowRight className="h-5 w-5" aria-hidden="true"/>
      </button>
    </div>
    <p className="sr-only" aria-live="polite">Welcome to EduEcho AI. Use Hear welcome to listen to a spoken greeting.</p>
  </section>;
};
