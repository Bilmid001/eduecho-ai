import React from "react";
import { Link } from "react-router-dom";
import { Volume2 } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="bg-navy-900 text-slate-200 border-t border-navy-700 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 font-bold text-xl text-white mb-3">
              <Volume2 className="w-6 h-6 text-softCyan" aria-hidden="true" />
              <span>EduEcho AI</span>
            </div>
            <p className="text-sm text-slate-300 max-w-md leading-relaxed">
              Turning Visual Lessons into Accessible Knowledge. Empowering blind and low-vision students across Nigeria and beyond to study diagrams, equations, and lecture notes independently.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white mb-3">Platform</h2>
            <ul className="space-y-2 text-sm">
              <li><Link to="/about" className="hover:text-softCyan">About EduEcho AI</Link></li>
              <li><Link to="/features" className="hover:text-softCyan">Features</Link></li>
              <li><Link to="/how-it-works" className="hover:text-softCyan">How It Works</Link></li>
              <li><Link to="/contact" className="hover:text-softCyan">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white mb-3">Compliance & Policies</h2>
            <ul className="space-y-2 text-sm">
              <li><Link to="/accessibility" className="hover:text-softCyan">Accessibility Statement (WCAG 2.2 AA)</Link></li>
              <li><Link to="/about" className="hover:text-softCyan">Privacy & Data Retention Policy</Link></li>
              <li><Link to="/about" className="hover:text-softCyan">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-navy-700 mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-400">
          <p>© 2026 EduEcho AI. Built with and for blind and low-vision students.</p>
          <p className="mt-2 sm:mt-0">Accessible Education Initiative • Nigeria</p>
        </div>
      </div>
    </footer>
  );
};
