import React, { useEffect, useState } from "react";
import { Users, FileCheck, Cpu, Headphones, MessageSquareWarning, CheckCircle2 } from "lucide-react";
import { apiFetch } from "../api";

export const AdminPortal: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [feedback, setFeedback] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAdminData = async () => {
    try {
      const [s, u, f] = await Promise.all([
        apiFetch("/api/admin/stats"),
        apiFetch("/api/admin/users"),
        apiFetch("/api/admin/feedback"),
      ]);
      setStats(s);
      setUsers(u);
      setFeedback(f);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const toggleUser = async (id: number) => {
    await apiFetch(`/api/admin/users/${id}/toggle-active`, { method: "PATCH" });
    loadAdminData();
  };

  const resolveFeedback = async (id: number) => {
    await apiFetch(`/api/admin/feedback/${id}/resolve`, { method: "PATCH" });
    loadAdminData();
  };

  if (loading) return <div className="max-w-7xl mx-auto p-8">Loading Admin Portal...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
      <div className="bg-navy-900 text-white p-7 rounded-2xl">
        <p className="text-xs uppercase tracking-wider text-softCyan font-bold">Restricted Administration Section</p>
        <h1 className="text-3xl font-bold mt-1">EduEcho AI Platform Monitoring & Governance</h1>
      </div>

      {/* Usage & AI Performance Statistics */}
      {stats && (
        <section aria-label="Usage Statistics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            { label: "Registered Users", val: stats.registered_users, icon: Users },
            { label: "Uploaded Materials", val: stats.total_uploaded_materials, icon: FileCheck },
            { label: "AI Processing Requests", val: stats.ai_processing_requests, icon: Cpu },
            { label: "Audio Lessons Generated", val: stats.audio_lessons_generated, icon: Headphones },
            { label: "Open Feedback Reports", val: stats.open_feedback_reports, icon: MessageSquareWarning },
            { label: "Avg AI Latency", val: `${stats.avg_ai_processing_ms} ms`, icon: CheckCircle2 },
          ].map((card, i) => (
            <div key={i} className="hc-card bg-white p-6 rounded-2xl border border-slate-200 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-navy-900 text-softCyan">
                <card.icon className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase">{card.label}</p>
                <p className="text-2xl font-bold text-navy-900">{card.val}</p>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* User Management */}
      <section className="hc-card bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <h2 className="text-xl font-bold text-navy-900">User Management</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="py-3 pr-4">Name</th>
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">Institution</th>
                <th className="py-3 pr-4">Role</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-slate-100">
                  <td className="py-3 pr-4 font-bold">{u.full_name}</td>
                  <td className="py-3 pr-4">{u.email}</td>
                  <td className="py-3 pr-4">{u.institution || "-"}</td>
                  <td className="py-3 pr-4 uppercase text-xs font-bold">{u.role}</td>
                  <td className="py-3 pr-4">{u.is_active ? "Active" : "Suspended"}</td>
                  <td className="py-3">
                    {u.role !== "admin" && (
                      <button
                        type="button"
                        onClick={() => toggleUser(u.id)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold hover:bg-slate-100"
                      >
                        {u.is_active ? "Suspend" : "Activate"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Feedback & AI Error Management */}
      <section className="hc-card bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <h2 className="text-xl font-bold text-navy-900">Feedback & AI Accuracy Reports</h2>
        {feedback.length === 0 ? (
          <p className="text-sm text-slate-600">No user reports submitted yet.</p>
        ) : (
          <div className="space-y-3">
            {feedback.map((fb) => (
              <div key={fb.id} className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase text-brandPurple">{fb.feedback_type} • {fb.status}</span>
                  <p className="font-bold text-navy-900 mt-1">{fb.feedback_message}</p>
                  <p className="text-xs text-slate-500">Reported by {fb.user_email}</p>
                </div>
                {fb.status === "open" && (
                  <button
                    type="button"
                    onClick={() => resolveFeedback(fb.id)}
                    className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold h-fit"
                  >
                    Mark Resolved
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
