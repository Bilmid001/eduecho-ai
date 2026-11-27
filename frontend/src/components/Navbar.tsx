import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, LogOut, Type } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useAccessibility } from "../context/AccessibilityContext";

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { highContrast, textSize, updateSettings, language, setLanguage } = useAccessibility();
  const navigate = useNavigate();
  const increaseTextSize = () => {
    const sizes: Array<"small" | "medium" | "large" | "xlarge"> = ["small", "medium", "large", "xlarge"];
    updateSettings({ textSize: sizes[Math.min(sizes.indexOf(textSize) + 1, sizes.length - 1)] });
  };
  return <header className="sticky top-0 z-40 bg-navy-900 text-white shadow-sm">
    <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:bg-white focus:p-3 focus:text-black">Skip to main content</a>
    <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between px-4">
      <Link to={user ? (user.role === "admin" ? "/admin" : "/dashboard") : "/login"} className="flex items-center gap-3 font-bold text-lg" aria-label="EduEcho AI home">
        <img src="/logo.jpeg" alt="" className="h-10 w-10 rounded-xl object-cover" /> EduEcho <span className="text-softCyan">AI</span>
      </Link>
      <div className="flex items-center gap-2">
        <label className="sr-only" htmlFor="app-language">App language</label><select id="app-language" value={language} onChange={(e) => setLanguage(e.target.value)} className="max-w-32 rounded-lg border border-slate-500 bg-navy-900 px-2 py-2 text-sm text-white"><option value="pidgin">Pidgin</option><option value="hausa">Hausa</option><option value="yoruba">Yoruba</option><option value="igbo">Igbo</option></select>
        <button type="button" onClick={() => updateSettings({ highContrast: !highContrast })} aria-pressed={highContrast} className="rounded-lg border border-slate-500 p-2" aria-label={highContrast ? "Turn off high contrast" : "Turn on high contrast"}><Eye aria-hidden="true" /></button>
        <button type="button" onClick={increaseTextSize} className="flex items-center gap-1 rounded-lg border border-slate-500 px-3 py-2 text-sm" aria-label={`Increase text size, currently ${textSize}`}><Type aria-hidden="true" /> Text size</button>
        {user ? <button type="button" onClick={() => { logout(); navigate("/login"); }} className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 font-semibold"><LogOut size={18} aria-hidden="true" /><span className="hidden sm:inline">Sign out</span></button> : <Link to="/login" className="rounded-lg bg-softCyan px-4 py-2 font-bold text-navy-900">Sign in</Link>}
      </div>
    </div>
  </header>;
};
