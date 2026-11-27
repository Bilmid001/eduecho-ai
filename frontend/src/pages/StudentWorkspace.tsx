import React, { useState, useEffect } from "react";
import {
  LayoutDashboard, Image as ImageIcon, FileText, Calculator, MessageSquare,
  Headphones, Library, Settings, User as UserIcon, HelpCircle, Upload,
  Play, Trash2, Edit3, AlertTriangle, Mic, Send, CheckCircle2, Loader2
} from "lucide-react";
import { apiFetch } from "../api";
import { useAuth } from "../context/AuthContext";
import { useAccessibility } from "../context/AccessibilityContext";
import { AudioPlayerBar } from "../components/AudioPlayerBar";

type TabKey =
  | "dashboard"
  | "explain-image"
  | "document-reader"
  | "equation-explainer"
  | "ask-eduecho"
  | "audio-lessons"
  | "library"
  | "settings"
  | "profile"
  | "help";

const ExplanationText: React.FC<{ text: string }> = ({ text }) => {
  const source = text.replace(/\\+(\r?\n)/g, "$1").replace(/\\n/g, "\n").replace(/\\([#*`_>+-])/g, "$1");
  const inline = (line: string) => line.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`") && part.endsWith("`")) return <code key={index} className="rounded bg-slate-100 px-1 py-0.5">{part.slice(1, -1)}</code>;
    if (part.startsWith("*") && part.endsWith("*")) return <em key={index}>{part.slice(1, -1)}</em>;
    return part;
  });

  return <div className="space-y-3 leading-relaxed text-slate-800 hc-muted">{source.split(/\r?\n/).map((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) return null;
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) return <h3 key={index} className="pt-2 text-lg font-bold text-navy-900">{inline(heading[2])}</h3>;
    const bullet = line.match(/^[-*]\s+(.+)$/);
    if (bullet) return <div key={index} className="flex gap-3 pl-2"><span aria-hidden="true">&bull;</span><span>{inline(bullet[1])}</span></div>;
    const numbered = line.match(/^\d+[.)]\s+(.+)$/);
    if (numbered) return <p key={index} className="pl-3">{inline(line)}</p>;
    return <p key={index}>{inline(line)}</p>;
  })}</div>;
};

export const StudentWorkspace: React.FC = () => {
  const { user, updateUser } = useAuth();
  const {
    speak, prepareSpeech, announce, speechSpeed, textSize, highContrast, updateSettings, language, setLanguage
  } = useAccessibility();

  const [activeTab, setActiveTab] = useState<TabKey>("dashboard");
  const [materials, setMaterials] = useState<any[]>([]);
  const [selectedMaterial, setSelectedMaterial] = useState<any | null>(null);
  const [loadingMaterials, setLoadingMaterials] = useState(true);
  const [reanalyzing, setReanalyzing] = useState(false);

  // Upload / Processing states
  const [file, setFile] = useState<File | null>(null);
  const [uploadTitle, setUploadTitle] = useState("");
  const [userNote, setUserNote] = useState("");
  const [processingStage, setProcessingStage] = useState<string>("");
  const [uploadError, setUploadError] = useState<string>("");

  // Equation state
  const [equationInput, setEquationInput] = useState("2x + 4 = 10");
  const [equationContext, setEquationContext] = useState("Linear algebra");
  const [eqLoading, setEqLoading] = useState(false);

  // Ask EduEcho state
  const [questionInput, setQuestionInput] = useState("");
  const [chatHistory, setChatHistory] = useState<any[]>([]);
  const [asking, setAsking] = useState(false);
  const [isListening, setIsListening] = useState(false);

  // Feedback report state
  const [reportOpen, setReportOpen] = useState(false);
  const [reportType, setReportType] = useState("Incorrect diagram interpretation");
  const [reportMsg, setReportMsg] = useState("");
  const [reportDone, setReportDone] = useState(false);
  const [profileForm, setProfileForm] = useState({ full_name: "", email: "", education_level: "", institution: "", preferred_format: "", current_password: "", new_password: "" });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");

  const loadMaterials = async () => {
    try {
      const list = await apiFetch("/api/materials");
      setMaterials(list);
      if (list.length > 0 && !selectedMaterial) {
        setSelectedMaterial(list[0]);
      }
    } catch {
      // handled gracefully
    } finally {
      setLoadingMaterials(false);
    }
  };

  const reanalyzeSavedImage = async () => {
    if (!selectedMaterial) return;
    setReanalyzing(true);
    announce("Retrying image analysis. Please wait.");
    try {
      const updated = await apiFetch(`/api/materials/${selectedMaterial.id}/reanalyze-image`, { method: "POST" });
      setSelectedMaterial(updated);
      setMaterials((current) => current.map((item) => item.id === updated.id ? updated : item));
      if (updated.explanation?.confidence_information?.startsWith("Demo Mode")) {
        announce("Image analysis is still unavailable. Check the backend terminal for the Gemini error.");
      } else {
        announce("Image analysis completed and this saved lesson has been updated.");
      }
    } catch (error: any) {
      announce(error.message || "Could not retry image analysis.");
    } finally {
      setReanalyzing(false);
    }
  };

  useEffect(() => {
    loadMaterials();
  }, []);

  useEffect(() => {
    if (user) setProfileForm({ full_name: user.full_name || "", email: user.email || "", education_level: user.education_level || "Undergraduate", institution: user.institution || "", preferred_format: user.preferred_format || "Audio + Structured Text", current_password: "", new_password: "" });
  }, [user]);

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    setProfileSaving(true);
    setProfileMessage("");
    try {
      const payload: Record<string, string> = {
        full_name: profileForm.full_name,
        email: profileForm.email,
        education_level: profileForm.education_level,
        institution: profileForm.institution,
        preferred_format: profileForm.preferred_format,
      };
      if (profileForm.new_password) {
        payload.current_password = profileForm.current_password;
        payload.new_password = profileForm.new_password;
      }
      const updated = await apiFetch("/api/auth/profile", { method: "PUT", body: JSON.stringify(payload) });
      updateUser(updated);
      setProfileForm((form) => ({ ...form, current_password: "", new_password: "" }));
      setProfileMessage("Your profile changes have been saved.");
      announce("Your profile has been updated.");
    } catch (error: any) {
      setProfileMessage(error.message || "Your profile could not be saved.");
    } finally {
      setProfileSaving(false);
    }
  };

  useEffect(() => {
    if (selectedMaterial) {
      apiFetch(`/api/ai/questions?material_id=${selectedMaterial.id}`)
        .then(setChatHistory)
        .catch(() => setChatHistory([]));
    }
  }, [selectedMaterial?.id]);

  useEffect(() => {
    const latestAnswer = chatHistory[chatHistory.length - 1]?.ai_response;
    if (latestAnswer) prepareSpeech(latestAnswer);
  }, [chatHistory, language]);

  const handleFileSubmit = async (e: React.FormEvent, mode: "Diagram" | "Lecture Note") => {
    e.preventDefault();
    if (!file) {
      setUploadError("Please select a valid file first.");
      return;
    }
    setUploadError("");
    const stages = [
      "1/5 Uploading material...",
      "2/5 Reading educational content...",
      "3/5 Analysing visual information...",
      "4/5 Generating structured explanation...",
      "5/5 Preparing audio lesson...",
    ];
    let step = 0;
    setProcessingStage(stages[0]);
    announce(stages[0]);

    const timer = setInterval(() => {
      step = Math.min(step + 1, stages.length - 1);
      setProcessingStage(stages[step]);
      announce(stages[step]);
    }, 600);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", uploadTitle || file.name);
      formData.append("category", mode);
      formData.append("user_note", userNote);

      const created = await apiFetch("/api/materials/upload", {
        method: "POST",
        body: formData,
      });
      clearInterval(timer);
      setProcessingStage("");
      setFile(null);
      setUploadTitle("");
      setUserNote("");
      await loadMaterials();
      setSelectedMaterial(created);
      announce("AI explanation and audio lesson are ready.");
    } catch (err: any) {
      clearInterval(timer);
      setProcessingStage("");
      setUploadError(err.message || "Processing failed. Please retry.");
      announce(`Error: ${err.message}`);
    }
  };

  const handleEquationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!equationInput.trim()) return;
    setEqLoading(true);
    announce("Analysing mathematical equation step by step.");
    try {
      const created = await apiFetch("/api/ai/explain-equation", {
        method: "POST",
        body: JSON.stringify({ equation: equationInput, context: equationContext }),
      });
      await loadMaterials();
      setSelectedMaterial(created);
      announce("Equation explanation ready.");
    } catch (err: any) {
      setUploadError(err.message);
    } finally {
      setEqLoading(false);
    }
  };

  const handleAskQuestion = async (e?: React.FormEvent, presetQuestion?: string) => {
    if (e) e.preventDefault();
    const qText = (presetQuestion || questionInput).trim();
    if (!qText) return;
    setAsking(true);
    announce("Asking EduEcho AI...");
    try {
      const reply = await apiFetch("/api/ai/ask-question", {
        method: "POST",
        body: JSON.stringify({
          material_id: selectedMaterial?.id || null,
          question: qText,
        }),
      });
      setChatHistory((prev) => [...prev, reply]);
      setQuestionInput("");
      announce("Answer received.");
    } catch (err: any) {
      announce(err.message);
    } finally {
      setAsking(false);
    }
  };

  const startVoiceQuestion = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      announce("Voice input is not supported in this browser. Please type your question.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-NG";
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setQuestionInput(transcript);
      announce(`Captured question: ${transcript}`);
    };
    recognition.start();
  };

  const handleDeleteMaterial = async (id: number) => {
    if (!window.confirm("Delete this saved lesson permanently?")) return;
    await apiFetch(`/api/materials/${id}`, { method: "DELETE" });
    const updated = materials.filter((m) => m.id !== id);
    setMaterials(updated);
    if (selectedMaterial?.id === id) {
      setSelectedMaterial(updated[0] || null);
    }
    announce("Lesson deleted.");
  };

  const handleDeleteAllMaterials = async () => {
    if (!materials.length || !window.confirm("Delete all recent learning activities and saved lessons? This cannot be undone.")) return;
    try {
      await Promise.all(materials.map((material) => apiFetch(`/api/materials/${material.id}`, { method: "DELETE" })));
      setMaterials([]);
      setSelectedMaterial(null);
      announce("All learning activities deleted.");
    } catch (error: any) {
      announce(error.message || "Some activities could not be deleted.");
    }
  };

  const handleRenameMaterial = async (mat: any) => {
    const newTitle = window.prompt("Enter new lesson title:", mat.title);
    if (!newTitle || !newTitle.trim()) return;
    const updated = await apiFetch(`/api/materials/${mat.id}`, {
      method: "PATCH",
      body: JSON.stringify({ title: newTitle.trim() }),
    });
    setMaterials((prev) => prev.map((m) => (m.id === mat.id ? updated : m)));
    if (selectedMaterial?.id === mat.id) setSelectedMaterial(updated);
    announce("Lesson renamed.");
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch("/api/feedback", {
      method: "POST",
      body: JSON.stringify({
        material_id: selectedMaterial?.id || null,
        feedback_type: reportType,
        feedback_message: reportMsg,
      }),
    });
    setReportDone(true);
    setReportMsg("");
    announce("Report submitted. Thank you for helping improve accuracy.");
  };

  const navItems: Array<{ key: TabKey; label: string; icon: any }> = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "explain-image", label: "Explain My Image", icon: ImageIcon },
    { key: "document-reader", label: "Document Reader", icon: FileText },
    { key: "equation-explainer", label: "Equation Explainer", icon: Calculator },
    { key: "ask-eduecho", label: "Ask EduEcho", icon: MessageSquare },
    { key: "audio-lessons", label: "Audio Lessons", icon: Headphones },
    { key: "library", label: "My Learning Library", icon: Library },
    { key: "settings", label: "Accessibility Settings", icon: Settings },
    { key: "profile", label: "Profile", icon: UserIcon },
    { key: "help", label: "Help & Support", icon: HelpCircle },
  ];
  const languageLabels: Record<string, Record<string, string>> = {
    pidgin: { Dashboard: "Dashboard", "Explain My Image": "Explain My Image", "Document Reader": "Read Document", "Equation Explainer": "Explain Equation", "Ask EduEcho": "Ask EduEcho", "Audio Lessons": "Audio Lessons", "My Learning Library": "My Learning Library", "Accessibility Settings": "Accessibility Settings", Profile: "Profile", "Help & Support": "Help & Support", "Quick Learning Actions": "Wetin You Fit Do Sharp-Sharp", "Recent Learning Activities": "Wetin You Don Learn Recently" },
    hausa: { Dashboard: "Allon aiki", "Explain My Image": "Bayyana Hotona", "Document Reader": "Mai karanta takardu", "Equation Explainer": "Bayyana lissafi", "Ask EduEcho": "Tambayi EduEcho", "Audio Lessons": "Darussan sauti", "My Learning Library": "Laburaren karatu na", "Accessibility Settings": "Saitunan sauƙin amfani", Profile: "Bayani na", "Help & Support": "Taimako", "Quick Learning Actions": "Ayyukan koyo cikin sauri", "Recent Learning Activities": "Ayyukan koyo na baya-bayan nan" },
    yoruba: { Dashboard: "Ojú ìṣàkóso", "Explain My Image": "Ṣàlàyé Àwòrán Mi", "Document Reader": "Olùkà ìwé", "Equation Explainer": "Ṣàlàyé Ìṣirò", "Ask EduEcho": "Béèrè lọ́wọ́ EduEcho", "Audio Lessons": "Ẹ̀kọ́ ohùn", "My Learning Library": "Ibi ìkàwé mi", "Accessibility Settings": "Ètò ìrànlọ́wọ́", Profile: "Àkọọ́lẹ̀ mi", "Help & Support": "Ìrànlọ́wọ́", "Quick Learning Actions": "Àwọn ìgbésẹ̀ kíákíá fún ẹ̀kọ́", "Recent Learning Activities": "Àwọn ẹ̀kọ́ tí o ṣẹ̀ṣẹ̀ ṣe" },
    igbo: { Dashboard: "Ogwe njikwa", "Explain My Image": "Kọwaa Foto M", "Document Reader": "Onye na-agụ akwụkwọ", "Equation Explainer": "Kọwaa Mgbakọ", "Ask EduEcho": "Jụọ EduEcho", "Audio Lessons": "Ihe ọmụmụ olu", "My Learning Library": "Ọbá akwụkwọ m", "Accessibility Settings": "Ntọala nnweta", Profile: "Profaịlụ m", "Help & Support": "Enyemaka", "Quick Learning Actions": "Omume mmụta ngwa ngwa", "Recent Learning Activities": "Ihe omume mmụta kacha ọhụrụ" },
  };
  const label = (english: string) => languageLabels[language]?.[english] || english;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Accessible Sidebar Navigation */}
      <aside aria-label="Student Workspace Navigation" className="self-start lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:col-span-3">
        <nav className="hc-card bg-white rounded-2xl border border-slate-200 p-3 space-y-1 shadow-sm">
          {navItems.map((item) => {
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => setActiveTab(item.key)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-sm font-bold transition ${
                  active
                    ? "bg-navy-900 text-white"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <item.icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{label(item.label)}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="lg:col-span-9 space-y-8">
        {/* Welcome Banner */}
        <section className="hc-card bg-gradient-to-r from-navy-900 to-brandPurple text-white rounded-2xl p-6 sm:p-8 shadow-sm">
          <p className="text-xs uppercase tracking-wider text-softCyan font-bold mb-1">
            {language === "pidgin" ? "Student Learning Workspace" : label("Dashboard")} • {user?.institution || "EduEcho AI"}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold">
            {language === "pidgin" ? `How far, ${user?.full_name?.split(" ")[0] || "Student"}? Wetin you wan learn today?` : `Welcome to EduEcho AI, ${user?.full_name?.split(" ")[0] || "Student"}. What would you like to learn today?`}
          </h1>
        </section>

        {/* DASHBOARD OVERVIEW */}
        {activeTab === "dashboard" && (
          <div className="space-y-8">
            <section aria-label="Quick Actions">
              <h2 className="text-xl font-bold text-navy-900 mb-4">{label("Quick Learning Actions")}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { label: "Explain an Image", desc: "Upload a diagram or whiteboard photo", tab: "explain-image" as TabKey, icon: ImageIcon },
                  { label: "Upload Lecture Notes", desc: "Read & summarise PDF or DOCX slides", tab: "document-reader" as TabKey, icon: FileText },
                  { label: "Explain an Equation", desc: "Step-by-step math & symbol breakdown", tab: "equation-explainer" as TabKey, icon: Calculator },
                  { label: "Ask EduEcho", desc: "Ask follow-up questions via text or voice", tab: "ask-eduecho" as TabKey, icon: MessageSquare },
                  { label: "Listen to Audio Lessons", desc: "Hands-free spoken revision player", tab: "audio-lessons" as TabKey, icon: Headphones },
                  { label: "Accessibility Settings", desc: "Adjust voice speed, contrast & font size", tab: "settings" as TabKey, icon: Settings },
                ].map((act, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveTab(act.tab)}
                    className="hc-card bg-white p-5 rounded-2xl border border-slate-200 hover:border-brandPurple text-left transition shadow-sm"
                  >
                    <act.icon className="w-7 h-7 text-brandPurple mb-3" aria-hidden="true" />
                    <p className="font-bold text-navy-900">{act.label}</p>
                    <p className="hc-muted text-xs text-slate-600 mt-1">{act.desc}</p>
                  </button>
                ))}
              </div>
            </section>

            {/* Recent Learning Activities */}
            <section aria-label="Recent Learning Activities">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-navy-900">{label("Recent Learning Activities")}</h2>
                {materials.length > 0 && <button type="button" onClick={handleDeleteAllMaterials} className="rounded-lg border border-red-300 px-3 py-2 text-sm font-bold text-red-800 hover:bg-red-50">Delete all activities</button>}
              </div>
              {loadingMaterials ? (
                <p>Loading your lessons...</p>
              ) : materials.length === 0 ? (
                <div className="hc-card bg-white p-6 rounded-2xl border border-slate-200">
                  <p>No lessons yet. Start by uploading an image or equation!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {materials.slice(0, 5).map((mat) => (
                    <div
                      key={mat.id}
                      className="hc-card bg-white p-5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <span className="text-xs font-bold uppercase text-brandPurple">{mat.material_category} • {mat.file_type}</span>
                        <h3 className="font-bold text-navy-900 text-lg">{mat.title}</h3>
                        <p className="hc-muted text-xs text-slate-500">
                          Processed on {new Date(mat.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedMaterial(mat);
                            setActiveTab("explain-image");
                          }}
                          className="px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-bold"
                        >
                          Open Explanation
                        </button>
                        {mat.explanation && !mat.explanation.confidence_information?.startsWith("Demo Mode") && (
                          <button
                            type="button"
                            onClick={() => speak(mat.explanation.audio_script)}
                            className="hc-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-softCyan text-navy-900 text-sm font-bold"
                          >
                            <Play className="w-4 h-4" aria-hidden="true" />
                            Play Audio
                          </button>
                        )}
                        <button type="button" onClick={() => handleDeleteMaterial(mat.id)} aria-label={`Delete ${mat.title}`} className="inline-flex items-center gap-2 rounded-xl border border-red-300 px-4 py-2 text-sm font-bold text-red-800 hover:bg-red-50"><Trash2 className="h-4 w-4" aria-hidden="true" /> Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* EXPLAIN MY IMAGE */}
        {activeTab === "explain-image" && (
          <section className="hc-card bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 space-y-6">
            <h2 className="text-2xl font-bold text-navy-900">Visual-to-Learning: Explain My Image</h2>
            <p className="hc-muted text-sm text-slate-600">
              Upload biology diagrams, physics schematics, charts, maps, or classroom whiteboard photos (PNG, JPG, JPEG up to 15 MB).
            </p>

            <form onSubmit={(e) => handleFileSubmit(e, "Diagram")} className="space-y-4">
              <div>
                <label htmlFor="img-upload" className="block font-bold text-sm mb-1.5">
                  Select or Capture Educational Image
                </label>
                <input
                  id="img-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/jpg"
                  capture="environment"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="block w-full text-sm file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:font-bold file:bg-navy-900 file:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="img-title" className="block font-bold text-sm mb-1">Lesson Title (Optional)</label>
                  <input
                    id="img-title"
                    placeholder="e.g. Human Heart Diagram"
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label htmlFor="img-note" className="block font-bold text-sm mb-1">Subject / Topic Context (Optional)</label>
                  <input
                    id="img-note"
                    placeholder="e.g. Biology - Circulatory System"
                    value={userNote}
                    onChange={(e) => setUserNote(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              {uploadError && (
                <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm font-semibold">
                  {uploadError}
                </div>
              )}

              {processingStage && (
                <div role="status" className="p-4 rounded-xl bg-cyan-50 border border-cyan-300 text-navy-900 font-bold flex items-center gap-3">
                  <Loader2 className="w-5 h-5 animate-spin text-brandPurple" aria-hidden="true" />
                  <span>{processingStage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={Boolean(processingStage)}
                className="hc-btn-primary inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brandPurple text-white font-bold hover:bg-purple-800 disabled:opacity-50"
              >
                <Upload className="w-5 h-5" aria-hidden="true" />
                Explain This Image
              </button>
            </form>
          </section>
        )}

        {/* DOCUMENT READER */}
        {activeTab === "document-reader" && (
          <section className="hc-card bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 space-y-6">
            <h2 className="text-2xl font-bold text-navy-900">Smart Lecture Assistant & Document Reader</h2>
            <p className="hc-muted text-sm text-slate-600">
              Upload PDF, DOCX, or TXT lecture notes. EduEcho AI extracts the text, structures headings, summarises key concepts, and prepares an audio revision lesson.
            </p>

            <form onSubmit={(e) => handleFileSubmit(e, "Lecture Note")} className="space-y-4">
              <div>
                <label htmlFor="doc-upload" className="block font-bold text-sm mb-1.5">
                  Upload Lecture Document (PDF, DOCX, TXT)
                </label>
                <input
                  id="doc-upload"
                  type="file"
                  accept=".pdf,.docx,.txt,.md"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="block w-full text-sm file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:font-bold file:bg-navy-900 file:text-white"
                />
              </div>
              <div>
                <label htmlFor="doc-title" className="block font-bold text-sm mb-1">Course / Lecture Title</label>
                <input
                  id="doc-title"
                  placeholder="e.g. PHY 101 - Introduction to Mechanics"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300"
                />
              </div>

              {processingStage && (
                <div role="status" className="p-4 rounded-xl bg-cyan-50 border border-cyan-300 text-navy-900 font-bold flex items-center gap-3">
                  <Loader2 className="w-5 h-5 animate-spin text-brandPurple" aria-hidden="true" />
                  <span>{processingStage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={Boolean(processingStage)}
                className="hc-btn-primary inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-navy-900 text-white font-bold"
              >
                <FileText className="w-5 h-5" aria-hidden="true" />
                Extract & Summarise Lecture
              </button>
            </form>
          </section>
        )}

        {/* EQUATION EXPLAINER */}
        {activeTab === "equation-explainer" && (
          <section className="hc-card bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 space-y-6">
            <h2 className="text-2xl font-bold text-navy-900">Mathematical Equation Explainer</h2>
            <p className="hc-muted text-sm text-slate-600">
              Enter any algebraic or scientific equation. EduEcho AI converts mathematical notation into clear spoken words and walks through the solution step-by-step.
            </p>

            <form onSubmit={handleEquationSubmit} className="space-y-4">
              <div>
                <label htmlFor="eq-input" className="block font-bold text-sm mb-1">Mathematical Equation</label>
                <input
                  id="eq-input"
                  required
                  value={equationInput}
                  onChange={(e) => setEquationInput(e.target.value)}
                  placeholder="e.g. 2x + 4 = 10 or E = mc^2"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 font-mono text-lg"
                />
              </div>
              <div>
                <label htmlFor="eq-ctx" className="block font-bold text-sm mb-1">Topic / Subject Context</label>
                <input
                  id="eq-ctx"
                  value={equationContext}
                  onChange={(e) => setEquationContext(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300"
                />
              </div>
              <button
                type="submit"
                disabled={eqLoading}
                className="hc-btn-primary inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brandPurple text-white font-bold"
              >
                <Calculator className="w-5 h-5" aria-hidden="true" />
                {eqLoading ? "Solving Step-by-Step..." : "Explain Equation Step-by-Step"}
              </button>
            </form>
          </section>
        )}

        {/* ACTIVE LESSON RESULTS & EXPLANATION VIEW */}
        {selectedMaterial && selectedMaterial.explanation && ["dashboard", "explain-image", "document-reader", "equation-explainer", "audio-lessons"].includes(activeTab) && (
          <section aria-label="AI Explanation Results" className="space-y-6">
            {!selectedMaterial.explanation.confidence_information?.startsWith("Demo Mode") && <AudioPlayerBar
              title={selectedMaterial.title}
              script={selectedMaterial.explanation.audio_script}
            />}

            <article className="hc-card bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 space-y-5 shadow-sm">
              {selectedMaterial.explanation.confidence_information?.startsWith("Demo Mode") && <div role="alert" className="rounded-xl border border-amber-400 bg-amber-50 p-4 text-amber-950"><p className="font-semibold">No image analysis has been saved for this lesson. Check that Gemini is configured and the backend is running, then retry the saved image.</p><button type="button" onClick={reanalyzeSavedImage} disabled={reanalyzing} className="mt-3 rounded-lg bg-amber-900 px-4 py-2 font-bold text-white disabled:opacity-60">{reanalyzing ? "Retrying analysis…" : "Retry image analysis"}</button></div>}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase text-brandPurple">
                    {selectedMaterial.material_category} • {selectedMaterial.explanation.confidence_information}
                  </span>
                  <h2 className="text-2xl font-bold text-navy-900 mt-1">{selectedMaterial.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setReportOpen(!reportOpen)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold hover:bg-slate-100"
                >
                  <AlertTriangle className="w-4 h-4 text-amber-600" aria-hidden="true" />
                  Report Inaccurate Explanation
                </button>
              </div>

              {reportOpen && (
                <form onSubmit={handleSubmitReport} className="p-4 rounded-xl bg-amber-50 border border-amber-300 space-y-3">
                  <h3 className="font-bold text-sm text-navy-900">Report an Issue with This Explanation</h3>
                  {reportDone ? (
                    <p className="text-sm text-emerald-800 font-semibold">Thank you! Your report has been logged for review.</p>
                  ) : (
                    <>
                      <select
                        aria-label="Issue category"
                        value={reportType}
                        onChange={(e) => setReportType(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                      >
                        <option>Incorrect text recognition</option>
                        <option>Incorrect diagram interpretation</option>
                        <option>Incorrect mathematical explanation</option>
                        <option>Inaccessible audio</option>
                        <option>Other problem</option>
                      </select>
                      <textarea
                        required
                        rows={2}
                        placeholder="Describe what was unclear or inaccurate..."
                        value={reportMsg}
                        onChange={(e) => setReportMsg(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                      />
                      <button type="submit" className="px-4 py-2 rounded-lg bg-navy-900 text-white text-xs font-bold">
                        Submit Report
                      </button>
                    </>
                  )}
                </form>
              )}

              {selectedMaterial.explanation.confidence_information?.startsWith("Demo Mode")
                ? <p className="text-slate-700 hc-muted">There is no image description yet. Retry image analysis above.</p>
                : <ExplanationText text={selectedMaterial.explanation.generated_explanation} />}
            </article>
          </section>
        )}

        {/* ASK EDUECHO INTERACTIVE Q&A */}
        {(activeTab === "ask-eduecho" || selectedMaterial) && (
          <section aria-label="Ask EduEcho Follow-up Questions" className="hc-card bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 space-y-5">
            <h2 className="text-xl font-bold text-navy-900">
              Ask EduEcho {selectedMaterial ? `about "${selectedMaterial.title}"` : ""}
            </h2>

            <div className="flex flex-wrap gap-2">
              {[
                "Explain this in simpler English",
                "Give me another example",
                "Summarise this topic",
                "What do the symbols mean?",
              ].map((prompt, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleAskQuestion(undefined, prompt)}
                  className="px-3.5 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-navy-900 text-xs font-bold"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {chatHistory.length > 0 && (
              <div className="space-y-4 max-h-96 overflow-y-auto p-4 rounded-xl bg-slate-50 border border-slate-200">
                {chatHistory.map((item) => (
                  <div key={item.id} className="space-y-2 border-b border-slate-200 pb-3 last:border-b-0">
                    <p className="font-bold text-sm text-brandPurple">You: {item.question}</p>
                    <p className="text-sm text-slate-800 leading-relaxed">{item.ai_response}</p>
                    <button
                      type="button"
                      onClick={() => speak(item.ai_response)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-navy-900 underline"
                    >
                      <Play className="w-3.5 h-3.5" aria-hidden="true" /> Listen to Answer
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={(e) => handleAskQuestion(e)} className="flex flex-col sm:flex-row gap-3">
              <label htmlFor="followup-input" className="sr-only">Ask a follow-up question</label>
              <input
                id="followup-input"
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                placeholder="Type or speak your question..."
                className="flex-1 px-4 py-3 rounded-xl border border-slate-300"
              />
              <button
                type="button"
                onClick={startVoiceQuestion}
                aria-label="Ask question using microphone"
                className={`px-4 py-3 rounded-xl border font-bold inline-flex items-center justify-center gap-2 ${
                  isListening ? "bg-red-600 text-white" : "border-slate-300 hover:bg-slate-100"
                }`}
              >
                <Mic className="w-5 h-5" aria-hidden="true" />
                {isListening ? "Listening..." : "Voice"}
              </button>
              <button
                type="submit"
                disabled={asking}
                className="hc-btn-primary px-6 py-3 rounded-xl bg-navy-900 text-white font-bold inline-flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                {asking ? "Thinking..." : "Ask"}
              </button>
            </form>
          </section>
        )}

        {/* MY LEARNING LIBRARY */}
        {activeTab === "library" && (
          <section className="hc-card bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-navy-900">My Learning Library</h2>
              <p className="hc-muted text-xs text-slate-500 mt-1">
                Data Retention Policy: Saved explanations and audio lessons remain stored in your private library until you choose to delete them.
              </p>
            </div>

            <div className="space-y-4">
              {materials.map((mat) => (
                <div key={mat.id} className="p-5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold uppercase text-brandPurple">{mat.material_category}</span>
                    <h3 className="text-lg font-bold text-navy-900">{mat.title}</h3>
                    <p className="text-xs text-slate-500">Saved on {new Date(mat.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedMaterial(mat);
                        setActiveTab("explain-image");
                      }}
                      className="px-3.5 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold"
                    >
                      Open Lesson
                    </button>
                    {mat.explanation && !mat.explanation.confidence_information?.startsWith("Demo Mode") && (
                      <button
                        type="button"
                        onClick={() => speak(mat.explanation.audio_script)}
                        className="px-3.5 py-2 rounded-xl bg-softCyan text-navy-900 text-xs font-bold"
                      >
                        Replay Audio
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRenameMaterial(mat)}
                      aria-label={`Rename ${mat.title}`}
                      className="p-2 rounded-xl border border-slate-300 hover:bg-slate-100"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteMaterial(mat.id)}
                      aria-label={`Delete ${mat.title}`}
                      className="p-2 rounded-xl border border-red-200 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ACCESSIBILITY SETTINGS */}
        {activeTab === "settings" && (
          <section className="hc-card bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 space-y-6">
            <h2 className="text-2xl font-bold text-navy-900">Accessibility Preferences</h2>

            <div className="space-y-5 max-w-xl">
              <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200">
                <div>
                  <p className="font-bold text-navy-900">High-Contrast Display Mode</p>
                  <p className="text-xs text-slate-600 hc-muted">Pure black background with high-contrast white and yellow accents</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={highContrast}
                  onClick={() => updateSettings({ highContrast: !highContrast })}
                  className={`px-4 py-2 rounded-xl font-bold text-sm ${
                    highContrast ? "bg-amber-400 text-black" : "bg-navy-900 text-white"
                  }`}
                >
                  {highContrast ? "Enabled" : "Disabled"}
                </button>
              </div>

              <div>
                <label htmlFor="pref-text-size" className="block font-bold text-sm mb-2">Text Size Scaling</label>
                <select
                  id="pref-text-size"
                  value={textSize}
                  onChange={(e) => updateSettings({ textSize: e.target.value as any })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white"
                >
                  <option value="small">Small (15px)</option>
                  <option value="medium">Medium (17px — Default)</option>
                  <option value="large">Large (20px)</option>
                  <option value="xlarge">Extra Large (23px)</option>
                </select>
              </div>

              <div>
                <label htmlFor="pref-speed" className="block font-bold text-sm mb-2">
                  Default Speech Speed: {speechSpeed}x
                </label>
                <input
                  id="pref-speed"
                  type="range"
                  min={0.75}
                  max={1.75}
                  step={0.25}
                  value={speechSpeed}
                  onChange={(e) => updateSettings({ speechSpeed: parseFloat(e.target.value) })}
                  className="w-full"
                />
              </div>
            </div>
          </section>
        )}

        {/* PROFILE */}
        {activeTab === "profile" && (
          <section className="space-y-6">
            <div className="hc-card rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
              <p className="text-sm font-bold uppercase tracking-wide text-brandPurple">Your account</p>
              <h2 className="mt-1 text-2xl font-bold text-navy-900">Profile & Settings</h2>
              <p className="mt-1 text-slate-600">Edit your personal details, learning preferences, and accessibility settings.</p>
            </div>

            <form onSubmit={saveProfile} className="hc-card space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
              {profileMessage && <p role="status" className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 font-semibold text-emerald-900">{profileMessage}</p>}
              <div className="flex items-center gap-4 rounded-2xl bg-navy-900 p-5 text-white"><div className="flex h-14 w-14 items-center justify-center rounded-full bg-softCyan text-xl font-bold text-navy-900" aria-hidden="true">{profileForm.full_name.slice(0, 1).toUpperCase()}</div><div><p className="text-lg font-bold">{profileForm.full_name || "Your name"}</p><p className="text-sm text-slate-200">{profileForm.email}</p></div></div>

              <fieldset className="space-y-4">
                <legend className="mb-2 text-lg font-bold text-navy-900">Personal details</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><label htmlFor="profile-name" className="mb-1 block font-bold">Full name</label><input id="profile-name" required minLength={2} maxLength={150} value={profileForm.full_name} onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })} className="w-full rounded-xl border border-slate-300 px-4 py-3" /></div>
                  <div><label htmlFor="profile-email" className="mb-1 block font-bold">Email address</label><input id="profile-email" type="email" required value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} className="w-full rounded-xl border border-slate-300 px-4 py-3" /></div>
                  <div><label htmlFor="profile-level" className="mb-1 block font-bold">Educational level</label><select id="profile-level" value={profileForm.education_level} onChange={(e) => setProfileForm({ ...profileForm, education_level: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3"><option>Secondary School (JSS/SSS)</option><option>Undergraduate</option><option>Postgraduate</option><option>Vocational / Continuing Ed</option></select></div>
                  <div><label htmlFor="profile-institution" className="mb-1 block font-bold">Institution</label><input id="profile-institution" maxLength={200} value={profileForm.institution} onChange={(e) => setProfileForm({ ...profileForm, institution: e.target.value })} className="w-full rounded-xl border border-slate-300 px-4 py-3" /></div>
                  <div><label htmlFor="profile-format" className="mb-1 block font-bold">Preferred learning format</label><select id="profile-format" value={profileForm.preferred_format} onChange={(e) => setProfileForm({ ...profileForm, preferred_format: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3"><option>Audio + Structured Text</option><option>Audio-First (Screen Reader Optimized)</option><option>Large High-Contrast Text + Audio</option></select></div>
                  <div><label htmlFor="profile-language" className="mb-1 block font-bold">App and voice language</label><select id="profile-language" value={language} onChange={(e) => { setLanguage(e.target.value); announce(`Language set to ${e.target.selectedOptions[0].text}`); }} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3"><option value="pidgin">Nigerian Pidgin English</option><option value="hausa">Hausa</option><option value="yoruba">Yoruba</option><option value="igbo">Igbo</option></select></div>
                </div>
              </fieldset>

              <fieldset className="space-y-4 border-t border-slate-200 pt-5">
                <legend className="mb-2 text-lg font-bold text-navy-900">Change password (optional)</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><label htmlFor="profile-current-password" className="mb-1 block font-bold">Current password</label><input id="profile-current-password" type="password" autoComplete="current-password" required={Boolean(profileForm.new_password)} value={profileForm.current_password} onChange={(e) => setProfileForm({ ...profileForm, current_password: e.target.value })} className="w-full rounded-xl border border-slate-300 px-4 py-3" /></div>
                  <div><label htmlFor="profile-new-password" className="mb-1 block font-bold">New password</label><input id="profile-new-password" type="password" autoComplete="new-password" minLength={6} value={profileForm.new_password} onChange={(e) => setProfileForm({ ...profileForm, new_password: e.target.value })} className="w-full rounded-xl border border-slate-300 px-4 py-3" /><p className="mt-1 text-xs text-slate-600">Use at least 6 characters. Leave blank to keep your current password.</p></div>
                </div>
              </fieldset>

              <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-5">
                <button type="submit" disabled={profileSaving} className="rounded-xl bg-navy-900 px-6 py-3 font-bold text-white disabled:opacity-60">{profileSaving ? "Saving profile…" : "Save profile changes"}</button>
                <button type="button" onClick={() => { if (user) setProfileForm({ full_name: user.full_name || "", email: user.email || "", education_level: user.education_level || "Undergraduate", institution: user.institution || "", preferred_format: user.preferred_format || "Audio + Structured Text", current_password: "", new_password: "" }); setProfileMessage(""); }} className="rounded-xl border border-slate-300 px-5 py-3 font-semibold">Discard unsaved changes</button>
              </div>
            </form>

            <section className="hc-card space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8" aria-labelledby="profile-accessibility-heading">
              <h3 id="profile-accessibility-heading" className="text-xl font-bold text-navy-900">Accessibility settings</h3>
              <div className="grid gap-5 sm:grid-cols-2">
                <div><label htmlFor="profile-text-size" className="mb-1 block font-bold">Text size</label><select id="profile-text-size" value={textSize} onChange={(e) => updateSettings({ textSize: e.target.value as any })} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3"><option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option><option value="xlarge">Extra large</option></select></div>
                <div><label htmlFor="profile-speech-speed" className="mb-1 block font-bold">Speech speed: {speechSpeed}x</label><input id="profile-speech-speed" type="range" min={0.75} max={1.75} step={0.25} value={speechSpeed} onChange={(e) => updateSettings({ speechSpeed: Number(e.target.value) })} className="w-full py-3" /></div>
                <div className="sm:col-span-2"><button type="button" role="switch" aria-checked={highContrast} onClick={() => updateSettings({ highContrast: !highContrast })} className={`rounded-xl px-5 py-3 font-bold ${highContrast ? "bg-amber-300 text-black" : "bg-navy-900 text-white"}`}>{highContrast ? "High contrast is on" : "Turn on high contrast"}</button></div>
              </div>
            </section>
          </section>
        )}

        {/* HELP & SUPPORT */}
        {activeTab === "help" && (
          <section className="hc-card bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 space-y-4">
            <h2 className="text-2xl font-bold text-navy-900">Help & Screen Reader Shortcuts</h2>
            <ul className="list-disc pl-6 space-y-2 text-sm text-slate-700 hc-muted">
              <li>Use <strong>Tab</strong> and <strong>Shift + Tab</strong> to navigate smoothly across all buttons and form inputs.</li>
              <li>Use the <strong>Skip to main content</strong> link at the very top of any page to bypass header menus.</li>
              <li>For best image capture results, hold your camera steady in good lighting so diagram labels remain sharp.</li>
            </ul>
          </section>
        )}
      </div>
    </div>
  );
};
