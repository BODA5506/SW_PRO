
// Backend Base URL
const API_URL =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1"
    ? "http://localhost:3000/api"
    : "https://smartcar-backend.vercel.app/api";

// API Endpoints
const ENDPOINTS = {
  register: "/auth/register",
  login: "/auth/login",
  logout: "/auth/logout",
  me: "/auth/me",

  questions: "/questions",
  answers: "/answers",
  myAnswers: "/questions/my-answers",

  recommendations: "/recommendations",

  cars: "/cars",
  compare: "/cars/compare",
  brands: "/brands",
  carTypes: "/car-types",

  showrooms: "/showrooms",
  showroomsNearby: "/showrooms/nearby",
  showroomCars: "/showroom-cars"
};

// Main API request function
async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("token");
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...options.headers
  };

  // Let the browser set the multipart boundary for FormData.
  if (isFormData) {
    delete headers["Content-Type"];
  }

  if (token && token !== "demo-token") {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers
    });
  } catch (error) {
    error.offline = true;
    console.error("Backend connection error:", error);
    throw error;
  }

  let data = {};

  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    const error = new Error(data.message || "API request failed");
    error.status = response.status;
    throw error;
  }

  return data;
}
// Keep compatibility with files using apiFetch
async function apiFetch(endpoint, options = {}) {
  return apiRequest(endpoint, options);
}
