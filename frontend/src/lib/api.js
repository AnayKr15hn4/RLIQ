import axios from "axios";
import { supabase } from "./supabaseClient";

// With no REACT_APP_BACKEND_URL set, call the backend on the same domain
// (on Vercel it is served at /api by api/index.py).
const BACKEND_URL = (process.env.REACT_APP_BACKEND_URL || "").replace(/\/+$/, "");
const BASE = `${BACKEND_URL}/api`;

// If the backend isn't reachable, hosts like Vercel answer /api/* with the
// site's index.html (status 200). Treat that as an error instead of handing
// an HTML string to code that expects JSON.
function rejectNonJson(response) {
  const type = String(response.headers?.["content-type"] || "");
  if (!type.includes("application/json")) {
    const err = new Error(
      `Backend did not return JSON for ${response.config?.url} (got ${type || "no content type"}). Is the API deployed?`
    );
    err.response = response;
    return Promise.reject(err);
  }
  return response;
}

function createClient() {
  const instance = axios.create({ baseURL: BASE });
  instance.interceptors.response.use(rejectNonJson);
  return instance;
}

export async function api() {
  const { data } = await supabase.auth.getSession();
  const token = data?.session?.access_token;
  const instance = createClient();
  if (token) instance.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  return instance;
}

// public fetch helper (no auth required)
export const publicApi = createClient();

export function extractYouTubeId(url) {
  if (!url) return null;
  const re =
    /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/;
  const m = url.match(re);
  return m ? m[1] : null;
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}
