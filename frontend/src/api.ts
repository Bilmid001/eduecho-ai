const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

export function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem("eduecho_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function apiFetch(path: string, options: RequestInit = {}) {
  const headers: HeadersInit = {
    ...getAuthHeaders(),
    ...(options.headers || {}),
  };
  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    (headers as Record<string, string>)["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    let errMsg = "An unexpected error occurred.";
    try {
      const data = await res.json();
      errMsg = data.detail || errMsg;
    } catch {
      errMsg = res.statusText || errMsg;
    }
    throw new Error(errMsg);
  }
  return res.json();
}
