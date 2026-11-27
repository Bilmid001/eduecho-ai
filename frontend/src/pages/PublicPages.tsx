import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Eye, Volume2, BookOpen, Calculator, MessageSquare, Headphones,
  Upload, Cpu, CheckCircle2, ShieldCheck, ArrowRight, Sparkles
} from "lucide-react";

export const HomePage: React.FC = () => {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-navy-900 via-navy-800 to-brandPurple text-white py-20 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-block px-3.5 py-1.5 rounded-full bg-softCyan/20 text-softCyan text-xs font-bold uppercase tracking-wider mb-4">
              Turning Visual Lessons into Accessible Knowledge
            </span>
            <h1 className="text-4xl sm:text-5xl font-bold leading-tight mb-6">
              Learning Should Never Be Limited by Sight.
            </h1>
            <p className="text-lg text-slate-200 leading-relaxed mb-8 max-w-xl">
              EduEcho AI transforms diagrams, equations, charts and lecture notes into simple explanations and audio lessons, helping blind and low-vision students learn independently.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/register"
                className="hc-btn-primary inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-softCyan text-navy-900 font-bold text-base hover:bg-cyan-300 shadow-lg"
              >
                Start Learning
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Link>
              <Link
                to="/how-it-works"
                className="inline-flex items-center gap-2 px-7 py-4 rounded-xl border-2 border-white text-white font-bold text-base hover:bg-white/10"
              >
                Explore How It Works
              </Link>
            </div>
          </div>

          {/* Accessible Hero Visual Flow */}
          <div
            role="img"
            aria-label="Illustration showing a student capturing a classroom diagram, EduEcho AI analysing the visual structure, and delivering spoken explanations through headphones."
            className="hc-card bg-white/10 backdrop-blur border border-white/20 rounded-3xl p-8 space-y-5"
          >
            <div className="flex items-center gap-4 bg-navy-900/80 p-4 rounded-2xl border border-slate-700">
              <span className="p-3 rounded-xl bg-softCyan text-navy-900 font-bold">1</span>
              <div>
                <p className="font-bold text-white">Student Captures Classroom Diagram</p>
                <p className="text-sm text-slate-300">Biology heart diagram, whiteboard chart, or equation photo</p>
              </div>
            </div>
            <div className="flex items-center gap-4 bg-navy-900/80 p-4 rounded-2xl border border-slate-700">
              <span className="p-3 rounded-xl bg-purple-400 text-navy-900 font-bold">2</span>
              <div>
                <p className="font-bold text-white">AI Analyses Visual & Mathematical Meaning</p>
                <p className="text-sm text-slate-300">Identifies chambers, arrows, symbols & spatial relationships</p>
              </div>
            </div>
            <div className="flex items-center gap-4 bg-navy-900/80 p-4 rounded-2xl border border-slate-700">
              <span className="p-3 rounded-xl bg-emerald-400 text-navy-900 font-bold">3</span>
              <div>
                <p className="font-bold text-white">Spoken Explanation & Interactive Q&A</p>
                <p className="text-sm text-slate-300">Clear audio lesson delivered directly via headphones or screen reader</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem & Solution */}
      <section className="max-w-7xl mx-auto px-4 py-16 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="hc-card bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
          <h2 className="text-2xl font-bold text-navy-900 mb-4">Visual Learning Should Be Accessible to Everyone.</h2>
          <p className="hc-muted text-slate-700 leading-relaxed">
            Lecturers rely heavily on whiteboard sketches, scientific diagrams, graphs, and equations. Blind and low-vision students often face barriers when screen readers only read raw filenames or unlabelled images—leaving them dependent on peers to explain essential concepts.
          </p>
        </div>

        <div className="hc-card bg-navy-900 text-white rounded-2xl p-8 shadow-sm">
          <h2 className="text-2xl font-bold text-softCyan mb-4">Meet Your New AI Learning Companion.</h2>
          <p className="text-slate-200 leading-relaxed">
            EduEcho AI goes beyond simple optical character recognition. It understands the educational meaning behind diagrams, reads equations step-by-step, organises lecture slides, and lets you ask follow-up questions in plain English.
          </p>
        </div>
      </section>

      {/* 5 Core Features Preview */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold text-center text-navy-900 mb-10">Five Core Learning Capabilities</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {[
            { icon: Eye, title: "Visual-to-Learning", desc: "Detailed spatial explanations of biology, physics, geography & chart diagrams." },
            { icon: Calculator, title: "Equation Explainer", desc: "Symbol-by-symbol spoken reading and step-by-step math solutions." },
            { icon: BookOpen, title: "Smart Lecture Assistant", desc: "Extracts, structures, and summarises PDF & DOCX lecture slides." },
            { icon: MessageSquare, title: "Interactive Learning", desc: "Ask follow-up questions like 'Explain this in simpler English'." },
            { icon: Headphones, title: "Audio Revision", desc: "Listen, pause, replay, and adjust speech speed for hands-free revision." },
          ].map((feat, idx) => (
            <div key={idx} className="hc-card bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col">
              <div className="p-3 rounded-xl bg-navy-900 text-softCyan w-fit mb-4">
                <feat.icon className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-bold text-lg text-navy-900 mb-2">{feat.title}</h3>
              <p className="hc-muted text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works (3 Steps) */}
      <section className="bg-slate-100 py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-navy-900 mb-10">How EduEcho AI Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: "Step 1", title: "Upload or Capture Educational Material", desc: "Upload a classroom photo, diagram, equation, or PDF lecture note." },
              { step: "Step 2", title: "Let AI Analyse and Explain It", desc: "Our multimodal AI extracts labels, interprets structure, and writes a clear guide." },
              { step: "Step 3", title: "Listen, Learn and Ask Questions", desc: "Play the spoken audio lesson and ask interactive follow-up questions anytime." },
            ].map((s, i) => (
              <div key={i} className="hc-card bg-white rounded-2xl p-7 border border-slate-200">
                <span className="text-xs font-bold uppercase tracking-wider text-brandPurple">{s.step}</span>
                <h3 className="text-xl font-bold text-navy-900 mt-1 mb-2">{s.title}</h3>
                <p className="hc-muted text-slate-600 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Impact & CTA */}
      <section className="max-w-5xl mx-auto px-4 py-16 text-center">
        <h2 className="text-3xl font-bold text-navy-900 mb-4">Your Learning Journey Starts Here.</h2>
        <p className="hc-muted text-lg text-slate-600 mb-8 max-w-2xl mx-auto">
          Supporting independent learning, educational inclusion, equal opportunities, and student confidence across schools and universities.
        </p>
        <Link
          to="/register"
          className="hc-btn-primary inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-brandPurple text-white font-bold text-base hover:bg-purple-800 shadow-md"
        >
          Get Started Free
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
};

export const AboutPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 py-14 space-y-8">
    <h1 className="text-4xl font-bold text-navy-900">About EduEcho AI</h1>
    <div className="hc-card bg-white p-8 rounded-2xl border border-slate-200 space-y-6 leading-relaxed">
      <section>
        <h2 className="text-2xl font-bold text-navy-900 mb-2">Our Story</h2>
        <p className="hc-muted text-slate-700">
          EduEcho AI was born in Nigeria to close the accessibility gap in STEM and visual-heavy classrooms. While text-based materials can be read by traditional screen readers, diagrams, whiteboard sketches, and equations remain locked behind sight.
        </p>
      </section>
      <section>
        <h2 className="text-2xl font-bold text-navy-900 mb-2">Our Mission & Vision</h2>
        <p className="hc-muted text-slate-700">
          <strong>Mission:</strong> To use artificial intelligence to remove visual barriers in education and create equal learning opportunities for students with visual impairments.<br />
          <strong>Vision:</strong> To make education more accessible by ensuring that blind and low-vision students can understand, participate in, and enjoy learning without unnecessary dependence on others.
        </p>
      </section>
      <section>
        <h2 className="text-2xl font-bold text-navy-900 mb-2">Our Commitment to Inclusion</h2>
        <p className="hc-muted text-slate-700">
          EduEcho AI is developed <strong>with</strong> blind and low-vision students—not simply for them. Every button, heading hierarchy, audio control, and high-contrast theme is engineered to meet WCAG 2.2 Level AA standards.
        </p>
      </section>
    </div>
  </div>
);

export const HowItWorksPage: React.FC = () => (
  <div className="max-w-5xl mx-auto px-4 py-14 space-y-8">
    <h1 className="text-4xl font-bold text-navy-900">How EduEcho AI Works</h1>
    <div className="space-y-5">
      {[
        { step: "Step 1: Upload", desc: "Upload a picture, classroom whiteboard photo, scientific diagram, equation, or PDF/DOCX lecture note." },
        { step: "Step 2: AI Analysis", desc: "Our vision and document engines extract text, mathematical symbols, labels, and spatial relationships." },
        { step: "Step 3: Structured Explanation", desc: "The AI translates visual details into clear, jargon-free headings and paragraphs." },
        { step: "Step 4: Spoken Audio", desc: "Listen immediately with play, pause, resume, replay, and adjustable playback speed controls." },
        { step: "Step 5: Interactive Q&A", desc: "Ask follow-up questions using keyboard or voice input to deepen your understanding." },
      ].map((item, idx) => (
        <div key={idx} className="hc-card bg-white p-6 rounded-2xl border border-slate-200 flex items-start gap-4">
          <CheckCircle2 className="w-7 h-7 text-brandPurple shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="text-xl font-bold text-navy-900">{item.step}</h2>
            <p className="hc-muted text-slate-700 mt-1">{item.desc}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const FeaturesPage: React.FC = () => (
  <div className="max-w-6xl mx-auto px-4 py-14 space-y-10">
    <h1 className="text-4xl font-bold text-navy-900">Platform Features & Roadmap</h1>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {[
        { title: "Visual-to-Learning (MVP Active)", desc: "Analyses biology, physics, chemistry, geography, and chart images with clear spatial descriptions." },
        { title: "Equation Explainer (MVP Active)", desc: "Reads mathematical symbols aloud and breaks down equations step-by-step." },
        { title: "Smart Lecture Assistant (MVP Active)", desc: "Extracts and summarises PDF, DOCX, and TXT lecture materials into accessible headings." },
        { title: "Interactive Ask EduEcho (MVP Active)", desc: "Context-aware AI tutor that answers follow-up questions in plain English." },
        { title: "Audio Revision Engine (MVP Active)", desc: "Built-in text-to-speech playback with speed control (0.75x to 1.75x)." },
        { title: "Future Roadmap (Planned)", desc: "Live whiteboard streaming, Nigerian language support (Hausa, Igbo, Yoruba, Pidgin), offline revision packs, and lecturer portals." },
      ].map((f, i) => (
        <div key={i} className="hc-card bg-white p-6 rounded-2xl border border-slate-200">
          <h2 className="text-xl font-bold text-navy-900 mb-2">{f.title}</h2>
          <p className="hc-muted text-slate-700 text-sm leading-relaxed">{f.desc}</p>
        </div>
      ))}
    </div>
  </div>
);

export const AccessibilityStatementPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 py-14 space-y-8">
    <h1 className="text-4xl font-bold text-navy-900">Accessibility Statement</h1>
    <div className="hc-card bg-white p-8 rounded-2xl border border-slate-200 space-y-5 leading-relaxed">
      <p className="hc-muted text-slate-700">
        EduEcho AI targets <strong>WCAG 2.2 Level AA</strong> conformance across all student and public workflows.
      </p>
      <ul className="list-disc pl-6 space-y-2 hc-muted text-slate-700">
        <li><strong>Screen Reader First:</strong> Semantic HTML5 landmarks, descriptive ARIA labels, and live status announcements for AI processing states.</li>
        <li><strong>Full Keyboard Navigation:</strong> Visible cyan focus indicators, skip-to-content links, and zero keyboard traps.</li>
        <li><strong>Low-Vision Customisation:</strong> Instant toggle for High-Contrast mode and 4 text scaling levels (Small to Extra Large).</li>
        <li><strong>Audio-First Learning:</strong> Integrated text-to-speech playback controls and Web Speech voice-to-text question input.</li>
      </ul>
    </div>
  </div>
);

export const ContactPage: React.FC = () => {
  const [sent, setSent] = useState(false);
  return (
    <div className="max-w-2xl mx-auto px-4 py-14">
      <h1 className="text-4xl font-bold text-navy-900 mb-4">Contact EduEcho AI</h1>
      <p className="hc-muted text-slate-600 mb-8">
        Partner with us, request an institutional demo, or share accessibility testing feedback.
      </p>
      {sent ? (
        <div role="status" className="p-6 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 font-semibold">
          Thank you! Your message has been received by the EduEcho AI team in Abuja, Nigeria.
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
          className="hc-card bg-white p-8 rounded-2xl border border-slate-200 space-y-5"
        >
          <div>
            <label htmlFor="c-name" className="block font-bold text-sm mb-1">Full Name</label>
            <input id="c-name" required className="w-full px-4 py-3 rounded-xl border border-slate-300" />
          </div>
          <div>
            <label htmlFor="c-email" className="block font-bold text-sm mb-1">Email Address</label>
            <input id="c-email" type="email" required className="w-full px-4 py-3 rounded-xl border border-slate-300" />
          </div>
          <div>
            <label htmlFor="c-msg" className="block font-bold text-sm mb-1">Message</label>
            <textarea id="c-msg" rows={4} required className="w-full px-4 py-3 rounded-xl border border-slate-300" />
          </div>
          <button type="submit" className="hc-btn-primary w-full py-3.5 rounded-xl bg-navy-900 text-white font-bold hover:bg-navy-800">
            Send Message
          </button>
        </form>
      )}
    </div>
  );
};
