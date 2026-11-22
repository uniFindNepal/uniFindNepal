/**
 * Centralized Read-Only API helper for uniFind Nepal.
 *
 * All React components call these functions instead of writing
 * raw fetch() URLs everywhere.
 *
 * API requests are sent to the Express backend.
 * The backend runs SELECT-only queries against MySQL.
 */

const API_BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

async function fetchJson(url) {
  // Send API requests to the deployed backend.
  // Keep image-credit requests on the frontend.
  const requestUrl = url.startsWith("/api/") ? `${API_BASE_URL}${url}` : url;

  const res = await fetch(requestUrl);

  if (!res.ok) {
    const err = new Error(`Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }

  return res.json();
}

function buildQuery(params = {}) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      searchParams.set(key, String(value).trim());
    }
  });

  const qs = searchParams.toString();
  return qs ? `?${qs}` : "";
}

export const api = {
  getDashboard() {
    return fetchJson("/api/dashboard");
  },

  searchAll(query) {
    return fetchJson(`/api/dashboard/search${buildQuery({ q: query })}`);
  },

  getUniversities(filters = {}) {
    return fetchJson(`/api/universities${buildQuery(filters)}`);
  },

  getUniversityBySlug(slug) {
    return fetchJson(`/api/universities/${encodeURIComponent(slug)}`);
  },

  getCampuses(filters = {}) {
    return fetchJson(`/api/campuses${buildQuery(filters)}`);
  },

  getCampusBySlug(slug) {
    return fetchJson(`/api/campuses/${encodeURIComponent(slug)}`);
  },

  getCourses(filters = {}) {
    return fetchJson(`/api/courses${buildQuery(filters)}`);
  },

  getCourseBySlug(slug) {
    return fetchJson(`/api/courses/${encodeURIComponent(slug)}`);
  },

  getProvinces() {
    return fetchJson("/api/provinces");
  },

  getProvinceBySlug(slug) {
    return fetchJson(`/api/provinces/${encodeURIComponent(slug)}`);
  },

  getFaculties() {
    return fetchJson("/api/faculties");
  },

  getImageCredits() {
    return fetchJson("/images/credits.json");
  },
};
