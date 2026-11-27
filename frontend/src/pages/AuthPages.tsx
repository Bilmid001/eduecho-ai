import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../api";

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("student@eduecho.ai");
  const [password, setPassword] = useState("Student123!");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(user.role === "admin" ? "/admin" : "/dashboard");
    } catch (err: any) {
      setError(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <h1 className="text-3xl font-bold text-navy-900 mb-2">Log In to EduEcho AI</h1>
      <p className="hc-muted text-sm text-slate-600 mb-6">
        Access your personal audio lessons, visual explanations, and saved library.
      </p>

      {error && (
        <div role="alert" className="mb-4 p-4 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm font-semibold">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="hc-card bg-white p-7 rounded-2xl border border-slate-200 space-y-5 shadow-sm">
        <div>
          <label htmlFor="login-email" className="block font-bold text-sm mb-1.5">Email Address</label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-300"
          />
        </div>

        <div>
          <label htmlFor="login-password" className="block font-bold text-sm mb-1.5">Password</label>
          <input
            id="login-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-300"
          />
        </div>

        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" defaultChecked className="w-4 h-4" />
            <span>Remember me</span>
          </label>
          <Link to="/forgot-password" className="text-brandPurple font-semibold hover:underline">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="hc-btn-primary w-full py-3.5 rounded-xl bg-navy-900 text-white font-bold hover:bg-navy-800 disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>

        <div className="pt-2 border-t border-slate-200 text-xs text-slate-600 space-y-1">
          <p><strong>Demo Student:</strong> student@eduecho.ai / Student123!</p>
          <p><strong>Demo Admin:</strong> admin@eduecho.ai / Admin123!</p>
        </div>
      </form>

      <p className="mt-5 text-center text-sm">
        New to EduEcho AI?{" "}
        <Link to="/register" className="text-brandPurple font-bold hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    confirmPassword: "",
    education_level: "Undergraduate",
    institution: "",
    preferred_format: "Audio + Structured Text",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await register({
        full_name: form.full_name,
        email: form.email,
        password: form.password,
        education_level: form.education_level,
        institution: form.institution,
        preferred_format: form.preferred_format,
      });
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-navy-900 mb-2">Create Student Account</h1>
      <p className="hc-muted text-sm text-slate-600 mb-6">
        Start turning classroom diagrams, equations, and lecture notes into spoken lessons.
      </p>

      {error && (
        <div role="alert" className="mb-4 p-4 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm font-semibold">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="hc-card bg-white p-7 rounded-2xl border border-slate-200 space-y-4 shadow-sm">
        <div>
          <label htmlFor="reg-name" className="block font-bold text-sm mb-1">Full Name *</label>
          <input
            id="reg-name"
            required
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            className="w-full px-4 py-3 rounded-xl border border-slate-300"
          />
        </div>
        <div>
          <label htmlFor="reg-email" className="block font-bold text-sm mb-1">Email Address *</label>
          <input
            id="reg-email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-4 py-3 rounded-xl border border-slate-300"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="reg-pass" className="block font-bold text-sm mb-1">Password *</label>
            <input
              id="reg-pass"
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label htmlFor="reg-cpass" className="block font-bold text-sm mb-1">Confirm Password *</label>
            <input
              id="reg-cpass"
              type="password"
              required
              minLength={6}
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-slate-300"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="reg-level" className="block font-bold text-sm mb-1">Educational Level</label>
            <select
              id="reg-level"
              value={form.education_level}
              onChange={(e) => setForm({ ...form, education_level: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white"
            >
              <option>Secondary School (JSS/SSS)</option>
              <option>Undergraduate</option>
              <option>Postgraduate</option>
              <option>Vocational / Continuing Ed</option>
            </select>
          </div>
          <div>
            <label htmlFor="reg-inst" className="block font-bold text-sm mb-1">Institution (Optional)</label>
            <input
              id="reg-inst"
              placeholder="e.g. University of Lagos"
              value={form.institution}
              onChange={(e) => setForm({ ...form, institution: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-slate-300"
            />
          </div>
        </div>
        <div>
          <label htmlFor="reg-fmt" className="block font-bold text-sm mb-1">Preferred Learning Format</label>
          <select
            id="reg-fmt"
            value={form.preferred_format}
            onChange={(e) => setForm({ ...form, preferred_format: e.target.value })}
            className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white"
          >
            <option>Audio + Structured Text</option>
            <option>Audio-First (Screen Reader Optimized)</option>
            <option>Large High-Contrast Text + Audio</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="hc-btn-primary w-full py-3.5 rounded-xl bg-brandPurple text-white font-bold hover:bg-purple-800 disabled:opacity-50"
        >
          {loading ? "Creating Account..." : "Create Account"}
        </button>
      </form>
    </div>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
    setMsg(res.message);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <h1 className="text-3xl font-bold text-navy-900 mb-2">Password Recovery</h1>
      <p className="hc-muted text-sm text-slate-600 mb-6">Enter your registered email address to receive recovery instructions.</p>
      {msg && (
        <div role="status" className="mb-4 p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm font-semibold">
          {msg}
        </div>
      )}
      <form onSubmit={handleSubmit} className="hc-card bg-white p-7 rounded-2xl border border-slate-200 space-y-4">
        <div>
          <label htmlFor="fp-email" className="block font-bold text-sm mb-1">Registered Email</label>
          <input
            id="fp-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-300"
          />
        </div>
        <button type="submit" className="hc-btn-primary w-full py-3 rounded-xl bg-navy-900 text-white font-bold">
          Request Password Reset
        </button>
      </form>
    </div>
  );
};
