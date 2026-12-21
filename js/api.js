
// Backend Base URL
const API_URL = "http://localhost:3000/api";

// How long to wait before deciding the backend is not responding (ms)
const API_TIMEOUT = 8000;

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

  const headers = {
    "Content-Type": "application/json",
    ...options.headers
  };

  if (token && token !== "demo-token") {
    headers.Authorization = `Bearer ${token}`;
  }

  // stop waiting if the backend hangs, so the page can use the sample data
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_TIMEOUT);

  let response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal
    });
  } catch (error) {
    error.offline = true;
    console.error("Backend connection error:", error);
    throw error;
  } finally {
    clearTimeout(timer);
  }

  let data = {};
  let isJson = true;

  try {
    data = await response.json();
  } catch {
    data = {};
    isJson = false;
  }

  if (!response.ok) {
    const error = new Error(data.message || "API request failed");
    error.status = response.status;
    // A 404 without a JSON answer means the route does not exist on the
    // backend yet, so the page falls back to the sample data.
    error.offline = (response.status === 404 && !isJson);
    throw error;
  }

  return data;
}

// Keep compatibility with files using apiFetch
async function apiFetch(endpoint, options = {}) {
  return apiRequest(endpoint, options);
}
