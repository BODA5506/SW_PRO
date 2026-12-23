// =========================================================
// common.js - small helpers used by every page
// Load order on every page:
//   api.js -> mock-cars.js -> (mock-dealers.js) -> common.js -> page.js
// =========================================================


// ---------- MAKE AN ELEMENT ----------
// We build pages with textContent, so text from the backend
// can never run as HTML.
function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text !== undefined && text !== null) {
    element.textContent = text;
  }
  return element;
}

// prices are in Egyptian pounds: 1250000 -> "EGP 1,250,000"
function formatPrice(number) {
  return "EGP " + Math.round(Number(number) || 0).toLocaleString("en-US");
}

// a budget this big means "no limit" (the quiz did not ask for one)
const BUDGET_ANY = 1e12;

function formatKm(number) {
  return Number(number || 0).toLocaleString("en-US") + " km";
}

function formatDate(isoText) {
  const date = new Date(isoText);
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}


// ---------- WORDS FOR SHOWING VALUES NICELY ----------
const LABELS = {
  fuel: { petrol: "Petrol", diesel: "Diesel", hybrid: "Hybrid", electric: "Electric", any: "Any fuel" },
  transmission: { automatic: "Automatic", manual: "Manual", any: "Any gearbox" },
  condition: { new: "New", used: "Used", any: "New or used" },
  body: { sedan: "Sedan", hatchback: "Hatchback", suv: "SUV", pickup: "Pickup", van: "Van / MPV" },
  usage: { city: "City driving", highway: "Highway driving", offroad: "Off-road", work: "For work", any: "Any use" },
  priority: {
    fuel_economy: "Fuel economy", comfort: "Comfort & technology", performance: "Performance",
    safety: "Safety", low_maintenance: "Low maintenance", any: "No priority"
  },
  seats: { 1: "Any size", 2: "1 - 2 people", 4: "3 - 4 people", 5: "5 people", 7: "6 or more people" }
};

function label(group, value) {
  return (LABELS[group] && LABELS[group][value]) || value;
}


// ---------- LOCAL STORAGE ----------
function getJSON(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return (value === null || value === undefined) ? fallback : value;
  } catch (error) {
    return fallback;
  }
}

function setJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}


// ---------- THE LOGGED-IN USER ----------
// saved by auth.js after login / register: { name, email, role }
// roles (Phase 2): "customer", "showroom_owner", "admin"
function normalizeRole(role) {
  const value = String(role || "").toLowerCase();
  if (["showroom_owner", "showroom-owner", "owner", "seller", "dealer"].indexOf(value) !== -1) return "showroom_owner";
  if (value === "admin") return "admin";
  return "customer";
}

function getUser() {
  const user = getJSON("user", null);
  if (user) {
    user.role = normalizeRole(user.role);
  }
  return user;
}

// showroom owners (and admins) can manage listings
function isOwner(user) {
  user = user || getUser();
  return !!user && (user.role === "showroom_owner" || user.role === "admin");
}

const ROLE_NAMES = { customer: "Customer", showroom_owner: "Showroom owner", admin: "Admin" };

function isLoggedIn() {
  return getUser() !== null;
}

function logout() {
  // tell the backend (if it is running), but do not wait long for it
  if (localStorage.getItem("token") && localStorage.getItem("token") !== "demo-token") {
    apiRequest(ENDPOINTS.logout, { method: "POST" }).catch(() => {});
  }
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "index.html";
}

function initials(name) {
  const parts = String(name || "?").trim().split(/\s+/);
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}


// ---------- SELLER LISTINGS (added in the dashboard) ----------
function getListings() {
  return getJSON("listings", []);
}

function saveListings(list) {
  setJSON("listings", list);
}

// =========================================================
// THE CAR CATALOG (cars, brands, body types) FROM THE DATABASE
//   GET /api/cars       -> every car with its brand, type and details
//   GET /api/brands     -> (optional) the brands table
//   GET /api/car-types  -> (optional) the body types table
// If brands / types have no route, we take them from the cars.
// If the backend is not running, we use the sample cars (mock-cars.js).
// Every page calls  await loadCatalog()  before it shows cars.
// =========================================================
let CATALOG = null;

// "SUV" -> "suv", "Pick up" -> "pick_up" (the value we filter on)
function slug(text) {
  return String(text || "").trim().toLowerCase().replace(/\s+/g, "_");
}

function listFrom(data, keys) {
  if (Array.isArray(data)) return data;
  for (const key of keys) {
    if (data && Array.isArray(data[key])) return data[key];
  }
  return [];
}

async function loadCatalog() {
  if (CATALOG) return CATALOG;

  let cars = null;
  let brands = null;
  let bodyTypes = null;
  let fromDatabase = false;

  try {
    const [carsData, brandsData, typesData] = await Promise.allSettled([
      apiRequest(ENDPOINTS.cars),
      apiRequest(ENDPOINTS.brands),
      apiRequest(ENDPOINTS.carTypes)
    ]);

    if (carsData.status === "fulfilled") {
      const list = listFrom(carsData.value, ["cars", "data", "results"]);
      if (list.length) {
        cars = list.map(normalizeCar);
        fromDatabase = true;
      }
    }
    if (fromDatabase && brandsData.status === "fulfilled") {
      const list = listFrom(brandsData.value, ["brands", "data"]);
      if (list.length) brands = list.map(b => (typeof b === "string" ? b : (b.name || b.title))).filter(Boolean);
    }
    if (fromDatabase && typesData.status === "fulfilled") {
      const list = listFrom(typesData.value, ["car_types", "carTypes", "types", "body_types", "data"]);
      if (list.length) {
        bodyTypes = list.map(t => {
          const name = typeof t === "string" ? t : (t.name || t.title);
          return { value: slug(name), label: name };
        }).filter(t => t.value);
      }
    }
  } catch (error) {
    // nothing: we use the sample cars below
  }

  if (!cars) {
    cars = mockCars.slice();
  }

  // cars added by showroom owners in this browser (dashboard)
  
// Add local listings only when database cars are unavailable
if (!fromDatabase) {
  getListings().forEach(listing => {
    if (
      listing.status === "active" &&
      !cars.some(c => String(c.id) === String(listing.id))
    ) {
      cars.push(listing);
    }
  });
}

  if (!brands) {
    brands = [...new Set(cars.map(c => c.brand).filter(Boolean))].sort();
  }
  if (!bodyTypes) {
    bodyTypes = [...new Set(cars.map(c => c.body).filter(Boolean))].sort()
      .map(value => ({ value: value, label: label("body", value) }));
  }
  bodyTypes.forEach(t => { LABELS.body[t.value] = t.label; });

  const fuels = [...new Set(cars.map(c => c.fuel).filter(Boolean))].sort()
    .map(value => ({ value: value, label: label("fuel", value) }));

  CATALOG = { cars, brands, bodyTypes, fuels, fromDatabase };
  return CATALOG;
}

// fill a <select> with options, keeping its first option ("Any ...")
function fillSelect(select, items) {
  const first = select.querySelector("option");
  select.innerHTML = "";
  if (first && first.value === "") select.appendChild(first);
  items.forEach(item => {
    const option = make("option", "", typeof item === "string" ? item : item.label);
    option.value = typeof item === "string" ? item : item.value;
    select.appendChild(option);
  });
}

// all cars (from the database once loadCatalog() has run)
function getAllCars() {
  if (CATALOG) return CATALOG.cars;
  const extra = getListings().filter(car => car.status === "active");
  return mockCars.concat(extra);
}

function findCar(id) {
  const all = (CATALOG ? CATALOG.cars : []).concat(mockCars, getListings());
  return all.find(car => String(car.id) === String(id)) || null;
}

// the backend may use other names for some fields (snake_case etc.)

function normalizeCar(raw) {
  const car = Object.assign({}, raw);

  // ID
  car.id = String(raw.id || raw._id || raw.slug || "");

  // Helper: extract a readable value
  const nameOf = value =>
    value && typeof value === "object"
      ? (value.name || value.title || "")
      : (value ?? "");

  // Brand and model
  car.brand = nameOf(raw.brand) || nameOf(raw.company) ||
              nameOf(raw.make) || nameOf(raw.car_brand) || "";

  car.model = nameOf(raw.model) || nameOf(raw.car_model) || "";

  // Use the imported listing title when available
  car.name = raw.name || raw.title ||
             [car.brand, car.model].filter(Boolean).join(" ") ||
             "Car listing";

  // Year
  car.year = Number(raw.year) || "—";

 // Get active showroom listings for this car
  // Get active showroom listings for this car
  const activeListings = (raw.showroom_cars || [])
    .filter(listing => listing.status === "active")
    .sort((a, b) => Number(a.price) - Number(b.price));

  // Use direct price if available, otherwise use the cheapest active listing
  const listing = activeListings[0];

  const priceValue = raw.price ?? listing?.price ?? 0;
  const priceText = String(priceValue).replace(/,/g, "");
  const priceMatch = priceText.match(/\d+(?:\.\d+)?/);

  car.price = priceMatch ? Number(priceMatch[0]) : 0;

  // Use listing details when the car itself has no values
  const mileageValue = raw.mileage ?? raw.mileage_km ?? listing?.mileage_km ?? 0;
  const mileageText = String(mileageValue).replace(/,/g, "");
  const mileageMatch = mileageText.match(/\d+(?:\.\d+)?/);

  car.mileage = mileageMatch ? Number(mileageMatch[0]) : 0;

  car.condition = raw.condition || listing?.condition || "unknown";

  // Do not invent specifications that are missing from the database
  car.seats = raw.seats ?? "—";

  car.fuel = slug(
    nameOf(raw.fuel) ||
    nameOf(raw.fuel_type) ||
    nameOf(raw.fuelType) ||
    "unknown"
  );

  car.transmission = slug(
    nameOf(raw.transmission) ||
    nameOf(raw.gearbox) ||
    "unknown"
  );

  const bodyName =
    nameOf(raw.body) ||
    nameOf(raw.body_type) ||
    nameOf(raw.car_type) ||
    nameOf(raw.carType) ||
    nameOf(raw.type) ||
    "unknown";

  car.body = slug(bodyName);

  if (!LABELS.body[car.body]) {
    LABELS.body[car.body] = bodyName;
  }

  // Other specifications
  car.engine = raw.engine || raw.engine_size || "";
  car.consumption = raw.consumption || raw.fuel_consumption || "";
  car.description = raw.description || raw.features || "";
  car.horsepower = raw.horsepower || raw.hp || "";
  car.usage = raw.usage || [];
  car.strengths = raw.strengths || [];

  // Recommendation score comes nested from the backend
  const recommendation = raw.recommendation || {};

  let score = recommendation.score ?? raw.score ?? 0;

  if (typeof score === "number" && score > 0 && score <= 1) {
    score = score * 100;
  }

  car.score = Math.round(Number(score) || 0);

  // Data coverage: percentage of available car attributes
const dataCoverage =
  recommendation.data_coverage ?? raw.data_coverage;

car.dataCoverage =
  dataCoverage == null || !Number.isFinite(Number(dataCoverage))
    ? null
    : Math.round(Number(dataCoverage));
  // Recommendation reasons
  const reasons = recommendation.reasons || raw.reasons || [];

  car.reasons = reasons.map(reason => {
    if (typeof reason === "string") return reason;

    const category = reason.category || "Preference";
    const percentage = reason.match_percentage;

    return percentage != null
      ? `${category}: ${percentage}% match`
      : category;
  });

  // Breakdown expected by the results page
  car.breakdown = reasons
    .filter(reason => typeof reason === "object")
    .map(reason => ({
      category: reason.category || "Preference",
      weight: reason.weight ?? 1,
      match: reason.match_percentage ?? 0
    }));

  // Images
  car.image =
    raw.image_url ||
    raw.imageUrl ||
    raw.image ||
    raw.photo_url ||
    raw.photo ||
    (Array.isArray(raw.images) && raw.images.length
      ? (raw.images[0].url || raw.images[0])
      : null);

  // Showroom data: backend returns a single showroom object
  if (raw.showroom) {
    car.showrooms = [raw.showroom];
  } else if (Array.isArray(raw.showrooms)) {
    car.showrooms = raw.showrooms;
  } else {
    car.showrooms = [];
  }

  // Color
  car.color =
    typeof raw.color === "string" && /^#[0-9a-f]{3,8}$/i.test(raw.color)
      ? raw.color
      : "#2f5bea";

  return car;
}



// ---------- SAVED (FAVOURITE) CARS ----------
function getSaved() {
  return getJSON("savedCars", []);
}

function isSaved(id) {
  return getSaved().indexOf(id) !== -1;
}

function toggleSaved(id) {
  const saved = getSaved();
  const index = saved.indexOf(id);
  if (index === -1) {
    saved.push(id);
  } else {
    saved.splice(index, 1);
  }
  setJSON("savedCars", saved);
  return index === -1;   // true = now saved
}

const HEART_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-7.5-4.6-10-9.3C.4 8.5 2.3 4.5 6 4.5c2.1 0 3.4 1.1 4 2.2.6-1.1 1.9-2.2 4-2.2 3.7 0 5.6 4 4 7.2C19.5 16.4 12 21 12 21z"/></svg>';

function makeSaveButton(carId) {
  const button = make("button", "save-btn");
  button.type = "button";
  button.innerHTML = HEART_SVG;   // fixed icon, no user text

  function refresh() {
    const saved = isSaved(carId);
    button.classList.toggle("saved", saved);
    button.setAttribute("aria-label", saved ? "Remove from saved cars" : "Save this car");
    button.title = saved ? "Saved" : "Save";
  }

  button.addEventListener("click", function (event) {
    event.preventDefault();
    event.stopPropagation();
    const nowSaved = toggleSaved(carId);
    refresh();
    showToast(nowSaved ? "Saved to your dashboard" : "Removed from saved cars");
  });

  refresh();
  return button;
}


// =========================================================
// CAR PICTURES
// If you put a real photo in images/cars/<car id>.jpg it is used.
// If not, we draw a simple car in the car's colour (SVG).
// =========================================================
function shade(hex, percent) {
  let color = String(hex || "#2f5bea").replace("#", "");
  if (color.length === 3) {
    color = color.split("").map(c => c + c).join("");
  }
  const num = parseInt(color, 16);
  let r = (num >> 16) & 255, g = (num >> 8) & 255, b = num & 255;
  const t = percent < 0 ? 0 : 255;
  const p = Math.abs(percent) / 100;
  r = Math.round((t - r) * p + r);
  g = Math.round((t - g) * p + g);
  b = Math.round((t - b) * p + b);
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

const CAR_SHAPES = {
  sedan: {
    body: "M28 142 C26 128 34 116 52 112 L112 104 L158 74 C170 66 182 63 198 63 L262 63 C280 63 292 68 304 78 L334 104 L362 109 C378 112 386 122 386 136 L386 142 C386 148 382 152 376 152 L344 152 A34 34 0 0 0 276 152 L144 152 A34 34 0 0 0 76 152 L36 152 C31 152 28 148 28 142 Z",
    windows: [
      "M124 104 L164 78 C172 73 182 71 194 71 L224 71 L224 104 Z",
      "M234 71 L262 71 C276 71 286 75 294 83 L316 104 L234 104 Z"
    ]
  },
  hatchback: {
    body: "M30 140 C28 118 36 104 54 100 L70 98 L112 68 C122 61 132 58 146 58 L250 58 C268 58 280 64 292 76 L326 104 L356 109 C374 112 384 122 384 136 L384 142 C384 148 380 152 374 152 L344 152 A34 34 0 0 0 276 152 L144 152 A34 34 0 0 0 76 152 L38 152 C33 152 30 147 30 140 Z",
    windows: [
      "M82 98 L118 72 C125 67 133 65 142 65 L196 65 L196 98 Z",
      "M206 65 L248 65 C262 65 272 70 282 80 L306 102 L206 98 Z"
    ]
  },
  suv: {
    body: "M26 140 L28 112 C28 104 34 98 44 96 L84 92 L120 56 C126 50 134 48 144 48 L284 48 C296 48 304 52 310 60 L338 94 L364 100 C378 103 386 112 386 126 L386 142 C386 148 382 152 376 152 L344 152 A34 34 0 0 0 276 152 L144 152 A34 34 0 0 0 76 152 L34 152 C29 152 26 147 26 140 Z",
    windows: [
      "M96 94 L128 60 C132 56 138 55 144 55 L196 55 L196 94 Z",
      "M206 55 L260 55 L260 94 L206 94 Z",
      "M270 55 L282 55 C290 55 296 58 300 63 L326 94 L270 94 Z"
    ]
  },
  van: {
    body: "M26 140 L26 70 C26 54 36 44 52 44 L270 44 C286 44 296 50 306 62 L342 98 L366 102 C379 105 386 114 386 127 L386 142 C386 148 382 152 376 152 L344 152 A34 34 0 0 0 276 152 L144 152 A34 34 0 0 0 76 152 L34 152 C29 152 26 147 26 140 Z",
    windows: [
      "M40 56 L118 56 L118 92 L40 92 Z",
      "M128 56 L206 56 L206 92 L128 92 Z",
      "M216 56 L268 56 C280 56 288 60 296 70 L322 96 L216 96 Z"
    ]
  },
  pickup: {
    body: "M26 142 L26 104 C26 99 30 96 36 96 L196 96 L196 62 C196 56 200 52 206 52 L282 52 C292 52 298 56 304 64 L330 98 L364 102 C378 104 386 114 386 128 L386 142 C386 148 382 152 376 152 L344 152 A34 34 0 0 0 276 152 L144 152 A34 34 0 0 0 76 152 L34 152 C29 152 26 147 26 142 Z",
    windows: [
      "M208 60 L252 60 L252 96 L208 96 Z",
      "M262 60 L280 60 C287 60 292 63 296 68 L318 96 L262 96 Z"
    ]
  }
};

// returns an SVG text of a car (side view, facing right)
function carSvgMarkup(car, withBackground) {
  const shape = CAR_SHAPES[car.body] || CAR_SHAPES.sedan;
  const color = car.color || "#2f5bea";
  const light = shade(color, 35);
  const dark = shade(color, -30);
  const glass = "#141019";

  let windows = "";
  shape.windows.forEach(path => {
    windows += '<path d="' + path + '" fill="' + glass + '" opacity="0.88"/>';
  });

  function wheel(x) {
    return '<circle cx="' + x + '" cy="152" r="27" fill="#111827"/>' +
           '<circle cx="' + x + '" cy="152" r="15" fill="#cbd5e1"/>' +
           '<circle cx="' + x + '" cy="152" r="5" fill="#64748b"/>';
  }

  const background = withBackground
    ? '<rect y="-15" width="400" height="250" fill="url(#bg)"/>'
    : "";

  // 400 x 250 = the same shape (16:10) as the photo boxes
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -15 400 250">' +
    '<defs>' +
      '<linearGradient id="paint" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="' + light + '"/>' +
        '<stop offset="0.55" stop-color="' + color + '"/>' +
        '<stop offset="1" stop-color="' + dark + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#221c2e"/><stop offset="1" stop-color="#121019"/>' +
      '</linearGradient>' +
    '</defs>' +
    background +
    '<ellipse cx="206" cy="180" rx="172" ry="9" fill="#000" opacity="0.5"/>' +
    '<path d="' + shape.body + '" fill="url(#paint)" stroke="' + dark + '" stroke-width="1.5"/>' +
    windows +
    '<path d="M366 116 L384 121 L384 127 L368 125 Z" fill="#fff7d6"/>' +
    '<path d="M28 120 L38 118 L38 128 L28 129 Z" fill="#ef4444"/>' +
    '<path d="M60 128 L370 128" stroke="' + dark + '" stroke-width="1.5" opacity="0.35"/>' +
    wheel(110) + wheel(310) +
    '</svg>';
}

function carSvgUrl(car, withBackground) {
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(carSvgMarkup(car, withBackground !== false));
}

// an <img> for a car: real photo if there is one, drawing if not
function carImage(car, className) {
  const img = make("img", className || "");
  img.alt = car.name || "Car";
  img.loading = "lazy";

  const drawing = carSvgUrl(car, true);
  if (car.image) {
    img.src = car.image;
  } else if (car.listing) {
    img.src = drawing;   // seller listings have no photo file
  } else {
    img.src = "images/cars/" + car.id + ".jpg";
  }
  img.onerror = function () {
    img.onerror = null;
    img.src = drawing;
  };
  return img;
}


// small "Photo: name, licence" link (the photo licences ask for credit)
function photoCredit(car) {
  if (!car.imageCredit) return null;
  const credit = make("a", "photo-credit", "Photo: " + car.imageCredit.author + " · " + car.imageCredit.license);
  credit.href = car.imageCredit.url;
  credit.target = "_blank";
  credit.rel = "noopener";
  return credit;
}


// ---------- ONE CAR CARD (used on many pages) ----------
function buildCarCard(car, options) {
  options = options || {};
  const card = make("article", "car-card");

  const imageLink = make("a", "car-card-image");
  imageLink.href = "car.html?id=" + encodeURIComponent(car.id) + (options.from ? "&from=" + options.from : "");
  imageLink.appendChild(carImage(car));
  const media = make("div", "car-card-media");
  media.appendChild(imageLink);
  const credit = photoCredit(car);
  if (credit) media.appendChild(credit);
  card.appendChild(media);

  const badgeText = options.badge || (car.condition === "new" ? "New" : "Used");
  const badge = make("span", "badge card-badge " + (car.condition === "new" ? "" : "grey"), badgeText);
  card.appendChild(badge);

  card.appendChild(makeSaveButton(car.id));

  const body = make("div", "car-card-body");
  const title = make("h3");
  const titleLink = make("a", "", car.name);
  titleLink.href = imageLink.href;
  title.appendChild(titleLink);
  body.appendChild(title);

  let meta = car.year + " · " + label("body", car.body);
  if (car.condition === "used" && car.mileage) {
    meta += " · " + formatKm(car.mileage);
  }
  body.appendChild(make("p", "car-card-meta", meta));

  const specs = make("div", "car-card-specs");
  specs.appendChild(make("span", "", car.seats + " seats"));
  specs.appendChild(make("span", "", label("fuel", car.fuel)));
  specs.appendChild(make("span", "", label("transmission", car.transmission)));
  body.appendChild(specs);

  const bottom = make("div", "car-card-bottom");
  bottom.appendChild(make("span", "car-card-price", formatPrice(car.price)));
  const view = make("a", "btn btn-outline btn-sm", "View details");
  view.href = imageLink.href;
  bottom.appendChild(view);
  body.appendChild(bottom);

  card.appendChild(body);
  return card;
}


// ---------- TOAST (small message at the bottom) ----------
let toastTimer = null;
function showToast(text) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = make("div", "toast");
    toast.id = "toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
  }
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}


// =========================================================
// NAVBAR AND FOOTER (same on every page)
// Each page has  <header id="site-header"></header>
//           and  <footer id="site-footer"></footer>
// and  <body data-page="home">  to mark the active link.
// =========================================================
const LOGO_HTML =
  '<span class="logo-mark"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M3 13l2-5a2 2 0 0 1 1.9-1.4h10.2A2 2 0 0 1 19 8l2 5v4a1 1 0 0 1-1 1h-1.5M5.5 18H4a1 1 0 0 1-1-1v-4h18"/>' +
  '<circle cx="7.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/></svg></span>' +
  '<span class="logo-text">Car<span>Match</span></span>';

function renderHeader() {
  const header = document.getElementById("site-header");
  if (!header) return;

  header.className = "navbar";
  header.innerHTML =
    '<div class="navbar-inner">' +
      '<a href="index.html" class="logo">' + LOGO_HTML + '</a>' +
      '<button class="nav-toggle" id="nav-toggle" type="button" aria-label="Open menu"><span></span><span></span><span></span></button>' +
      '<nav class="nav-links">' +
        '<a href="index.html" data-link="home">Home</a>' +
        '<a href="cars.html" data-link="cars">Browse cars</a>' +
        '<a href="quiz.html" data-link="quiz">Find my car</a>' +
        '<a href="dealers.html" data-link="dealers">Showrooms</a>' +
        '<a href="index.html#about" data-link="about">About</a>' +
      '</nav>' +
      '<div class="nav-user" id="nav-user"></div>' +
    '</div>';

  // mark the link of this page
  const page = document.body.getAttribute("data-page");
  const active = header.querySelector('[data-link="' + page + '"]');
  if (active) {
    active.classList.add("active");
  }

  // right side: login buttons, or the user's name
  const userBox = document.getElementById("nav-user");
  const user = getUser();

  if (user) {
    const dash = make("a", "btn btn-light btn-sm", "Dashboard");
    dash.href = "dashboard.html";
    userBox.appendChild(dash);

    const avatar = make("a", "avatar", initials(user.name));
    avatar.href = "dashboard.html#profile";
    avatar.title = user.name;
    userBox.appendChild(avatar);

    const out = make("button", "btn btn-outline btn-sm", "Log out");
    out.type = "button";
    out.addEventListener("click", logout);
    userBox.appendChild(out);
  } else {
    const login = make("a", "btn btn-light btn-sm", "Log in");
    login.href = "login.html";
    userBox.appendChild(login);

    const signup = make("a", "btn btn-sm", "Sign up");
    signup.href = "register.html";
    userBox.appendChild(signup);
  }

  // phone menu
  document.getElementById("nav-toggle").addEventListener("click", function () {
    header.classList.toggle("open");
  });
}

function renderFooter() {
  const footer = document.getElementById("site-footer");
  if (!footer) return;

  footer.className = "footer";
  footer.id = "about";
  footer.innerHTML =
    '<div class="container">' +
      '<div class="footer-grid">' +
        '<div>' +
          '<a href="index.html" class="logo">' + LOGO_HTML + '</a>' +
          '<p>CarMatch helps you find the right car for your budget and lifestyle, ' +
          'then shows you which dealers near you have it.</p>' +
          '<p style="margin-top:10px">A software engineering project built by [OUR TEAM NAMES].</p>' +
        '</div>' +
        '<div><h4>Explore</h4><ul>' +
          '<li><a href="cars.html">Browse cars</a></li>' +
          '<li><a href="quiz.html">Find my car</a></li>' +
          '<li><a href="dealers.html">Showrooms map</a></li>' +
        '</ul></div>' +
        '<div><h4>Account</h4><ul>' +
          '<li><a href="login.html">Log in</a></li>' +
          '<li><a href="register.html">Create account</a></li>' +
          '<li><a href="dashboard.html">Dashboard</a></li>' +
        '</ul></div>' +
        '<div><h4>Cities</h4><ul>' +
          '<li><a href="dealers.html?city=Cairo">Cairo</a></li>' +
          '<li><a href="dealers.html?city=Giza">Giza</a></li>' +
          '<li><a href="dealers.html?city=Alexandria">Alexandria</a></li>' +
          '<li><a href="dealers.html?city=Hurghada">Hurghada</a></li>' +
        '</ul></div>' +
      '</div>' +
      '<div class="footer-bottom">' +
        '<span>&copy; 2026 CarMatch. All rights reserved.</span>' +
        '<span>Prices and cars shown are sample data for the project.</span>' +
      '</div>' +
    '</div>';
}

renderHeader();
renderFooter();
