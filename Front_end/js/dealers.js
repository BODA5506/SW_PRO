// =========================================================
// dealers.js - map + list of showrooms:  dealers.html?car=...&city=...
//
// Backend:
//   GET /api/showrooms?car_id=...            -> { showrooms: [...] }
//   GET /api/showrooms/nearby?lat=..&lng=..  -> { showrooms: [... with distance_km] }
// If the backend is not running we use mock-dealers.js, which holds REAL
// showrooms in Egypt taken from OpenStreetMap (matched to cars by brand).
// =========================================================

const params = new URLSearchParams(window.location.search);
let carId = params.get("car");
const startCity = params.get("city") || "all";

const citySelect = document.getElementById("city-select");
const titleBox = document.getElementById("dealers-title");
const subBox = document.getElementById("dealers-sub");
const listBox = document.getElementById("dealer-list");
const nearBtn = document.getElementById("near-btn");

let showrooms = [];      // all showrooms we know about
let userPosition = null; // { lat, lng } after "Near me"

let chosenCar = null;   // set in START, once the cars are loaded from the database


// ---------- CLEAN UP A SHOWROOM FROM THE BACKEND ----------
function normalizeShowroom(raw) {
  const cars = raw.cars || raw.car_ids ||
    (raw.showroom_cars || raw.listings || []).map(l => String(l.car_id || (l.car && l.car.id) || l.id));
  return {
    id: String(raw.id),
    name: raw.name || "Showroom",
    city: raw.city || "",
    area: raw.area || raw.district || "",
    address: raw.address || "",
    phone: raw.phone || raw.phone_number || "",
    lat: Number(raw.lat !== undefined ? raw.lat : raw.latitude),
    lng: Number(raw.lng !== undefined ? raw.lng : raw.longitude),
    cars: cars.map(String),
    brands: raw.brands || (raw.brand ? [raw.brand] : []),
    type: raw.type || "showroom",
    website: raw.website || "",
    hours: raw.hours || raw.opening_hours || "",
    osm: raw.osm || "",
    distance: raw.distance_km !== undefined ? Number(raw.distance_km) : null
  };
}

// distance between two points on Earth in km (haversine formula)
function distanceKm(a, b) {
  const toRad = x => x * Math.PI / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}


// ---------- THE CAR WE ARE LOOKING FOR ----------
function showChosenCar() {
  if (!chosenCar) return;
  const box = document.getElementById("chosen-car");
  box.appendChild(carImage(chosenCar));
  const text = make("div");
  text.appendChild(make("strong", "", chosenCar.name));
  text.appendChild(make("span", "", chosenCar.year + " · " + formatPrice(chosenCar.price)));
  box.appendChild(text);
  const all = make("a", "btn btn-light btn-sm", "Show all showrooms");
  all.href = "dealers.html";
  box.appendChild(all);
  box.hidden = false;
}


// ---------- SET UP THE MAP ----------
let map = null;
let markerLayer = null;
let markers = {};

if (window.L) {
  map = L.map("map").setView([30.0444, 31.2357], 10);
  // Dark map pictures from Esri (free, no account key needed).
  // We do not use tile.openstreetmap.org: it blocks pages opened as a file
  // (they send no website address), which showed "Access blocked" tiles.
  const esri = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/";
  L.tileLayer(esri + "World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 16,
    attribution: "Map &copy; Esri, HERE, Garmin, &copy; OpenStreetMap contributors"
  }).addTo(map);
  // street and city names on top
  L.tileLayer(esri + "World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 16
  }).addTo(map);
  markerLayer = L.layerGroup().addTo(map);
} else {
  document.getElementById("map").appendChild(make("p", "empty-message", "The map could not load. Check your internet connection."));
}


// ---------- WHICH SHOWROOMS TO SHOW ----------
function getShowrooms(city) {
  const list = showrooms.filter(s => {
    if (chosenCar && !showroomHasCar(s, chosenCar)) return false;
    if (city !== "all" && s.city !== city) return false;
    return true;
  });

  if (userPosition) {
    list.forEach(s => {
      if (s.distance === null || s.distance === undefined) s.distance = distanceKm(userPosition, s);
    });
    list.sort((a, b) => a.distance - b.distance);
  }
  return list;
}

function updateText(count, city) {
  titleBox.textContent = chosenCar ? chosenCar.brand + " showrooms for the " + chosenCar.name : "Car showrooms in Egypt";
  const where = userPosition ? "sorted by distance from you" : "in " + (city === "all" ? "all cities" : city);
  subBox.textContent = count + (count === 1 ? " showroom " : " showrooms ") + where + ".";
}

function highlight(id) {
  listBox.querySelectorAll(".dealer-item").forEach(item => {
    const on = item.dataset.id === id;
    item.classList.toggle("active", on);
    if (on) item.scrollIntoView({ block: "nearest", behavior: "smooth" });
  });
}


// ---------- ONE PIN ----------
function addMarker(showroom) {
  if (!map || isNaN(showroom.lat)) return;
  const marker = L.marker([showroom.lat, showroom.lng]).addTo(markerLayer);

  const popup = make("div");
  popup.appendChild(make("strong", "", showroom.name));
  popup.appendChild(make("br"));
  popup.appendChild(document.createTextNode(showroom.address));
  popup.appendChild(make("br"));
  popup.appendChild(document.createTextNode(showroom.phone));
  marker.bindPopup(popup);

  marker.on("click", () => highlight(showroom.id));
  markers[showroom.id] = marker;
}


// ---------- ONE ITEM IN THE LIST ----------
function buildItem(showroom) {
  const item = make("div", "dealer-item");
  item.dataset.id = showroom.id;
  item.tabIndex = 0;
  item.setAttribute("role", "button");

  const top = make("div", "dealer-top");
  top.appendChild(make("span", "area", [showroom.area, showroom.city].filter(Boolean).join(", ")));
  if (showroom.distance !== null && showroom.distance !== undefined && userPosition) {
    top.appendChild(make("span", "distance", showroom.distance.toFixed(1) + " km away"));
  }
  item.appendChild(top);
  item.appendChild(make("strong", "", showroom.name));

  const tags = make("div", "dealer-tags");
  tags.appendChild(make("span", "badge" + (showroom.type === "service" ? " grey" : ""),
    showroom.type === "service" ? "Service centre" : "Showroom"));
  (showroom.brands || []).forEach(b => tags.appendChild(make("span", "badge grey", b)));
  item.appendChild(tags);

  item.appendChild(make("p", "", [showroom.address, showroom.phone, showroom.hours].filter(Boolean).join(" · ")));

  const links = make("div", "dealer-links");
  if (showroom.phone) {
    const call = make("a", "btn btn-light btn-sm", "Call");
    call.href = "tel:" + showroom.phone.replace(/\s/g, "");
    links.appendChild(call);
  }
  const directions = make("a", "btn btn-outline btn-sm", "Directions");
  directions.href = "https://www.google.com/maps/dir/?api=1&destination=" + showroom.lat + "," + showroom.lng;
  directions.target = "_blank";
  directions.rel = "noopener";
  links.appendChild(directions);
  if (showroom.website) {
    const site = make("a", "btn btn-light btn-sm", "Website");
    site.href = showroom.website;
    site.target = "_blank";
    site.rel = "noopener";
    links.appendChild(site);
  }
  if (showroom.osm) {
    const source = make("a", "source-link", "Map data");
    source.href = "https://www.openstreetmap.org/" + showroom.osm;
    source.target = "_blank";
    source.rel = "noopener";
    source.title = "See this place on OpenStreetMap";
    links.appendChild(source);
  }
  item.appendChild(links);
  links.addEventListener("click", event => event.stopPropagation());

  function select() {
    if (map && markers[showroom.id]) {
      map.setView([showroom.lat, showroom.lng], 15);
      markers[showroom.id].openPopup();
    }
    highlight(showroom.id);
  }
  item.addEventListener("click", select);
  item.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      select();
    }
  });
  return item;
}


// ---------- SHOW THE SHOWROOMS ----------
function showShowrooms(city) {
  const list = getShowrooms(city);

  if (markerLayer) markerLayer.clearLayers();
  markers = {};
  listBox.innerHTML = "";
  updateText(list.length, city);

  if (userPosition && map) {
    L.circleMarker([userPosition.lat, userPosition.lng], { radius: 8, color: "#2f5bea", fillOpacity: 0.9 })
      .addTo(markerLayer).bindPopup("You are here");
  }

  if (list.length === 0) {
    listBox.appendChild(make("p", "empty-message",
      chosenCar
        ? "We have no " + chosenCar.brand + " showroom on the map" + (city === "all" ? "" : " in " + city) + " yet. Try another city or tap Near me."
        : "No showrooms here yet. Try another city."));
    return;
  }

  list.forEach(showroom => {
    addMarker(showroom);
    listBox.appendChild(buildItem(showroom));
  });

  if (map) {
    const points = list.filter(s => !isNaN(s.lat)).map(s => [s.lat, s.lng]);
    if (userPosition) points.push([userPosition.lat, userPosition.lng]);
    if (points.length) map.fitBounds(points, { padding: [40, 40], maxZoom: 14 });
  }
}

citySelect.addEventListener("change", () => showShowrooms(citySelect.value));


// ---------- "NEAR ME" ----------
nearBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    showToast("Your browser cannot share your location.");
    return;
  }
  nearBtn.disabled = true;
  nearBtn.textContent = "Finding you...";

  navigator.geolocation.getCurrentPosition(async position => {
    userPosition = { lat: position.coords.latitude, lng: position.coords.longitude };
    try {
      const query = "?lat=" + userPosition.lat + "&lng=" + userPosition.lng + (carId ? "&car_id=" + encodeURIComponent(carId) : "");
      const data = await apiRequest(ENDPOINTS.showroomsNearby + query);
      const list = Array.isArray(data) ? data : (data.showrooms || []);
      if (list.length) showrooms = list.map(normalizeShowroom);
    } catch (error) {
      // backend offline: we measure the distance here instead
      showrooms.forEach(s => { s.distance = null; });
    }
    citySelect.value = "all";
    nearBtn.textContent = "Sorted by distance";
    showShowrooms("all");
  }, () => {
    nearBtn.disabled = false;
    nearBtn.textContent = "Near me";
    showToast("Location was not shared. Pick a city instead.");
  }, { timeout: 10000 });
});


// ---------- CITY LIST (made from the showrooms we have) ----------
function fillCities() {
  const cities = [...new Set(showrooms.map(s => s.city).filter(Boolean))].sort();
  citySelect.innerHTML = "";
  const all = make("option", "", "All cities");
  all.value = "all";
  citySelect.appendChild(all);
  cities.forEach(city => {
    const count = showrooms.filter(s => s.city === city && (!chosenCar || showroomHasCar(s, chosenCar))).length;
    const option = make("option", "", city + " (" + count + ")");
    option.value = city;
    citySelect.appendChild(option);
  });
  citySelect.value = startCity;
  if (citySelect.value === "") {
    citySelect.value = "all";
  }
}


// ---------- START: ask the backend, else use the real OpenStreetMap list ----------
loadCatalog().then(() => {
  chosenCar = carId ? findCar(carId) : null;
  if (!chosenCar) carId = null;
  showChosenCar();
  return apiRequest(ENDPOINTS.showrooms + (carId ? "?car_id=" + encodeURIComponent(carId) : ""))
  .then(data => {
    const list = Array.isArray(data) ? data : (data.showrooms || []);
    if (!list.length) throw new Error("No showrooms in the database yet");
    showrooms = list.map(normalizeShowroom);
  })
  .catch(() => {
    showrooms = mockDealers.map(normalizeShowroom);
  })
  .finally(() => {
    fillCities();
    showShowrooms(citySelect.value);
  });
});
