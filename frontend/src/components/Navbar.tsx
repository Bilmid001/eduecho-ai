import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Volume2, Menu, X, Eye, Type } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useAccessibility } from "../context/AccessibilityContext";

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { highContrast, textSize, updateSettings } = useAccessibility();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const cycleTextSize = () => {
    const order: Array<"small" | "medium" | "large" | "xlarge"> = ["small", "medium", "large", "xlarge"];
    const next = order[(order.indexOf(textSize) + 1) % order.length];
    updateSettings({ textSize: next });
  };

  return (
    <header className="sticky top-0 z-50 bg-navy-900 text-white border-b border-navy-700 shadow-sm">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 bg-softCyan text-navy-900 font-bold px-4 py-2 rounded"
      >
        Skip to main content
      </a>

      <nav aria-label="Main Navigation" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center gap-3 font-bold text-xl tracking-tight">
            <span className="p-2 rounded-xl bg-softCyan text-navy-900">
              <Volume2 className="w-6 h-6" aria-hidden="true" />
            </span>
            <span>EduEcho <span className="text-softCyan">AI</span></span>
          </Link>

          <div className="hidden lg:flex items-center gap-6 text-sm font-medium">
            <Link to="/" className="hover:text-softCyan transition">Home</Link>
            <Link to="/about" className="hover:text-softCyan transition">About</Link>
            <Link to="/features" className="hover:text-softCyan transition">Features</Link>
            <Link to="/how-it-works" className="hover:text-softCyan transition">How It Works</Link>
            <Link to="/accessibility" className="hover:text-softCyan transition">Accessibility</Link>
            <Link to="/contact" className="hover:text-softCyan transition">Contact</Link>
          </div>

          <div className="hidden lg:flex items-center gap-3">
            <button
              type="button"
              onClick={() => updateSettings({ highContrast: !highContrast })}
              aria-pressed={highContrast}
              aria-label="Toggle high contrast display"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-600 hover:border-softCyan text-xs font-semibold"
            >
              <Eye className="w-4 h-4" aria-hidden="true" />
              {highContrast ? "Standard Contrast" : "High Contrast"}
            </button>
            <button
              type="button"
              onClick={cycleTextSize}
              aria-label={`Adjust text size, currently ${textSize}`}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-600 hover:border-softCyan text-xs font-semibold"
            >
              <Type className="w-4 h-4" aria-hidden="true" />
              Text: {textSize.toUpperCase()}
            </button>

            {user ? (
              <>
                <Link
                  to={user.role === "admin" ? "/admin" : "/dashboard"}
                  className="px-4 py-2.5 rounded-lg bg-brandPurple hover:bg-purple-700 font-semibold text-sm"
                >
                  {user.role === "admin" ? "Admin Portal" : "Dashboard"}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate("/");
                  }}
                  className="px-3 py-2 rounded-lg border border-slate-500 text-sm hover:bg-navy-800"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="px-4 py-2 rounded-lg hover:text-softCyan font-semibold text-sm">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="hc-btn-primary px-5 py-2.5 rounded-lg bg-softCyan text-navy-900 hover:bg-cyan-300 font-bold text-sm"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 rounded-lg border border-slate-600"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden pb-6 space-y-3 border-t border-navy-700 pt-4">
            <Link to="/" onClick={() => setMobileOpen(false)} className="block py-2">Home</Link>
            <Link to="/about" onClick={() => setMobileOpen(false)} className="block py-2">About</Link>
            <Link to="/features" onClick={() => setMobileOpen(false)} className="block py-2">Features</Link>
            <Link to="/how-it-works" onClick={() => setMobileOpen(false)} className="block py-2">How It Works</Link>
            <Link to="/accessibility" onClick={() => setMobileOpen(false)} className="block py-2">Accessibility</Link>
            <Link to="/contact" onClick={() => setMobileOpen(false)} className="block py-2">Contact</Link>
            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => updateSettings({ highContrast: !highContrast })}
                className="px-3 py-2 rounded border border-slate-500 text-xs"
              >
                {highContrast ? "Standard Contrast" : "High Contrast"}
              </button>
              <button type="button" onClick={cycleTextSize} className="px-3 py-2 rounded border border-slate-500 text-xs">
                Text Size: {textSize}
              </button>
            </div>
            <div className="pt-2 flex gap-3">
              {user ? (
                <Link
                  to={user.role === "admin" ? "/admin" : "/dashboard"}
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2 rounded bg-softCyan text-navy-900 font-bold"
                >
                  Open Workspace
                </Link>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="px-4 py-2 rounded border border-white">
                    Login
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="px-4 py-2 rounded bg-softCyan text-navy-900 font-bold">
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};
