// =========================================================
// api.js - every request to the backend goes through here
// =========================================================

// where the backend runs (change this when it is deployed)
const API_URL = "http://localhost:3000/api";

// how long we wait before we decide the backend is not running
const API_TIMEOUT = 5000;

// Every backend address in one place (the Phase 2 API contract).
// If the backend team renames a route, change it only here.
// See API_CONTRACT.md for the request and response of each one.
const ENDPOINTS = {
  register: "/auth/register",          // POST
  login: "/auth/login",                // POST
  logout: "/auth/logout",              // POST
  me: "/auth/me",                      // GET / PUT
  questions: "/questions",             // GET
  answers: "/answers",                 // POST
  recommendations: "/recommendations", // POST
  cars: "/cars",                       // GET,  GET /cars/:id
  compare: "/cars/compare",            // GET ?ids=1,2 (optional)
  brands: "/brands",                   // GET (optional: brands table)
  carTypes: "/car-types",              // GET (optional: body types table)
  showrooms: "/showrooms",             // GET,  POST
  showroomsNearby: "/showrooms/nearby",// GET ?lat=..&lng=..
  showroomCars: "/showroom-cars"       // POST, PUT /:id, DELETE /:id
};

// Send a request to the backend.
//   apiRequest("/questions")
//   apiRequest("/auth/login", { method: "POST", body: JSON.stringify({...}) })
//
// If the backend cannot be reached, the error has  error.offline = true
// so the page can fall back to the sample data in the mock-*.js files.
async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    ...options.headers
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  // stop waiting after API_TIMEOUT milliseconds
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_TIMEOUT);

  let response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal
    });
  } catch (networkError) {
    // server not running, wrong URL, CORS problem or timeout
    const error = new Error("Could not reach the server.");
    error.offline = true;
    throw error;
  } finally {
    clearTimeout(timer);
  }

  // read the answer (it may be empty or not JSON)
  let data = null;
  try {
    data = await response.json();
  } catch (parseError) {
    data = null;
  }

  if (!response.ok) {
    const error = new Error((data && (data.message || data.error)) || "Something went wrong");
    error.status = response.status;
    // 404 on the whole API usually means the route does not exist yet
    error.offline = (response.status === 404 && data === null);
    throw error;
  }

  if (data === null) {
    const error = new Error("The server sent an empty answer.");
    error.offline = true;
    throw error;
  }

  return data;
}
