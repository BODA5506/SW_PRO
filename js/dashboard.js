// =========================================================
// dashboard.js - the user's dashboard
//   Buyers : overview, saved cars, quiz history, profile
//   Showroom owners: the same + "Showroom inventory" (add / edit / delete cars)
//
// Listings are saved in this browser (localStorage "listings").
// When the backend is running we also send them to:
//   POST /api/showroom-cars   PUT /api/showroom-cars/:id   DELETE /api/showroom-cars/:id
// =========================================================

const user = getUser();
const sections = ["overview", "listings", "saved", "history", "profile"];


function isSeller() {
  return isOwner(getUser());
}

function myListings() {
  return getListings().filter(car => car.owner === getUser().email);
}

// send to the backend only with a real login (not demo mode)
function syncWithServer(endpoint, method, body) {
  if (localStorage.getItem("token") === "demo-token") return;
  apiRequest(endpoint, { method: method, body: body ? JSON.stringify(body) : undefined })
    .catch(error => console.warn("Server not updated:", error.message));
}


// =========================================================
// MENU (the part after # in the address picks the section)
// =========================================================
function showSection(name) {
  if (sections.indexOf(name) === -1 || (name === "listings" && !isSeller())) {
    name = "overview";
  }
  sections.forEach(s => {
    document.getElementById("section-" + s).classList.toggle("active", s === name);
  });
  document.querySelectorAll("#dash-menu a").forEach(link => {
    link.classList.toggle("active", link.dataset.section === name);
  });

  if (name === "overview") renderOverview();
  if (name === "listings") renderInventory();
  if (name === "saved") renderSaved();
  if (name === "history") renderHistory();
  if (name === "profile") renderProfile();
}

window.addEventListener("hashchange", () => showSection(location.hash.slice(1)));


// =========================================================
// START
// =========================================================
function startDashboard() {
  renderUserBox();
  showSection(location.hash.slice(1) || "overview");
  setupInventory();
  setupModal();
  setupProfile();
}

function renderUserBox() {
  const current = getUser();
  document.getElementById("side-avatar").textContent = initials(current.name);
  document.getElementById("side-name").textContent = current.name;
  document.getElementById("side-role").textContent = (ROLE_NAMES[current.role] || "Customer") + " account";

  document.querySelectorAll(".seller-only").forEach(el => {
    el.hidden = !isOwner(current);
  });
}


// =========================================================
// OVERVIEW
// =========================================================
function statTile(title, value, note) {
  const tile = make("div", "stat");
  tile.appendChild(make("span", "", title));
  tile.appendChild(make("strong", "", value));
  if (note) tile.appendChild(make("small", "", note));
  return tile;
}

function miniRow(car, rightText, extra) {
  const row = make("a", "mini-row");
  row.href = "car.html?id=" + encodeURIComponent(car.id);
  row.appendChild(carImage(car));
  const text = make("div");
  text.appendChild(make("strong", "", car.name));
  text.appendChild(make("span", "", extra || (car.year + " · " + label("fuel", car.fuel))));
  row.appendChild(text);
  row.appendChild(make("b", "", rightText));
  return row;
}

function renderOverview() {
  const current = getUser();
  const firstName = current.name.split(" ")[0];
  document.getElementById("welcome").textContent = "Welcome back, " + firstName;

  const history = getJSON("quizHistory", []);
  const saved = getSaved();
  const grid = document.getElementById("stat-grid");
  grid.innerHTML = "";

  const recentList = document.getElementById("recent-list");
  recentList.innerHTML = "";
  const recentTitle = document.getElementById("recent-title");
  const recentLink = document.getElementById("recent-link");

  if (isSeller()) {
    const cars = myListings();
    const active = cars.filter(c => c.status === "active");
    const sold = cars.filter(c => c.status === "sold");
    const value = active.reduce((sum, c) => sum + c.price, 0);

    document.getElementById("welcome-sub").textContent = "Here is how your inventory looks today.";
    grid.appendChild(statTile("Total cars", cars.length, "in your inventory"));
    grid.appendChild(statTile("Active", active.length, "visible to buyers"));
    grid.appendChild(statTile("Sold", sold.length, "marked as sold"));
    grid.appendChild(statTile("Stock value", formatPrice(value), "active cars"));

    recentTitle.textContent = "Latest cars you added";
    recentLink.href = "#listings";
    const latest = cars.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4);
    if (latest.length === 0) {
      recentList.appendChild(make("p", "muted-text", "You have not added any cars yet."));
    }
    latest.forEach(car => recentList.appendChild(miniRow(car, formatPrice(car.price), car.year + " · " + car.status)));

  } else {
    const last = history[0];
    document.getElementById("welcome-sub").textContent = "Your saved cars and latest matches.";
    grid.appendChild(statTile("Saved cars", saved.length, "with the heart button"));
    grid.appendChild(statTile("Quizzes taken", history.length, "on this device"));
    grid.appendChild(statTile("Best match", last ? last.top[0].name : "-", last ? last.top[0].score + "% match" : "take the quiz"));
    grid.appendChild(statTile("Budget", last && last.profile.budget_max < BUDGET_ANY ? formatPrice(last.profile.budget_max) : "-", "from your last quiz"));
  }

  // buyers (and sellers who took the quiz) see their latest matches
  if (!isSeller()) {
    recentTitle.textContent = "Your latest matches";
    recentLink.href = "results.html";
    const last = history[0];
    if (!last) {
      recentList.appendChild(make("p", "muted-text", "No matches yet. Take the quiz to get your top 3 cars."));
    } else {
      last.top.forEach(item => {
        const car = findCar(item.id);
        if (car) recentList.appendChild(miniRow(car, item.score + "%"));
      });
    }
  }
}


// =========================================================
// INVENTORY (sellers)
// =========================================================
let statusFilter = "all";

function setupInventory() {
  document.getElementById("listing-search").addEventListener("input", renderInventory);

  document.querySelectorAll("#status-tabs button").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll("#status-tabs button").forEach(b => b.classList.remove("active"));
      button.classList.add("active");
      statusFilter = button.dataset.status;
      renderInventory();
    });
  });
}

const STATUS_BADGES = { active: ["Active", "green"], draft: ["Draft", "amber"], sold: ["Sold", "grey"] };

function renderInventory() {
  const box = document.getElementById("inventory");
  const search = document.getElementById("listing-search").value.trim().toLowerCase();
  box.innerHTML = "";

  const all = myListings();
  const cars = all
    .filter(car => statusFilter === "all" || car.status === statusFilter)
    .filter(car => car.name.toLowerCase().indexOf(search) !== -1)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  document.getElementById("inventory-empty").hidden = all.length > 0;
  if (all.length > 0 && cars.length === 0) {
    box.appendChild(make("p", "muted-text", "No cars match this search."));
  }

  cars.forEach(car => {
    const card = make("article", "inv-card" + (car.status === "sold" ? " sold" : ""));

    const image = make("a", "inv-image");
    image.href = "car.html?id=" + encodeURIComponent(car.id);
    image.appendChild(carImage(car));
    const badgeInfo = STATUS_BADGES[car.status] || STATUS_BADGES.active;
    image.appendChild(make("span", "badge " + badgeInfo[1], badgeInfo[0]));
    card.appendChild(image);

    const body = make("div", "inv-body");
    body.appendChild(make("h3", "", car.year + " " + car.name));
    body.appendChild(make("p", "meta", label("body", car.body) + " · " + label("fuel", car.fuel) + " · " + car.city));

    const numbers = make("div", "inv-numbers");
    [[formatPrice(car.price), "Price"], [formatKm(car.mileage), "Mileage"], [car.seats, "Seats"]].forEach(([value, name]) => {
      const cell = make("div");
      cell.appendChild(make("strong", "", value));
      cell.appendChild(make("span", "", name));
      numbers.appendChild(cell);
    });
    body.appendChild(numbers);

    const actions = make("div", "inv-actions");
    const edit = make("button", "btn btn-light btn-sm", "Edit");
    edit.type = "button";
    edit.addEventListener("click", () => openModal(car));

    const toggle = make("button", "btn btn-outline btn-sm", car.status === "sold" ? "Relist" : "Mark sold");
    toggle.type = "button";
    toggle.addEventListener("click", () => {
      updateListing(car.id, { status: car.status === "sold" ? "active" : "sold" });
      showToast(car.status === "sold" ? "Car is active again" : "Marked as sold");
    });

    const remove = make("button", "btn btn-danger btn-sm", "Delete");
    remove.type = "button";
    remove.addEventListener("click", () => {
      if (confirm("Delete the " + car.name + "? This cannot be undone.")) {
        saveListings(getListings().filter(c => c.id !== car.id));
        syncWithServer(ENDPOINTS.showroomCars + "/" + encodeURIComponent(car.id), "DELETE");
        renderInventory();
        showToast("Car deleted");
      }
    });

    actions.appendChild(edit);
    actions.appendChild(toggle);
    actions.appendChild(remove);
    body.appendChild(actions);
    card.appendChild(body);
    box.appendChild(card);
  });
}

function updateListing(id, changes) {
  const list = getListings().map(car => car.id === id ? Object.assign({}, car, changes) : car);
  saveListings(list);
  const updated = list.find(car => car.id === id);
  syncWithServer(ENDPOINTS.showroomCars + "/" + encodeURIComponent(id), "PUT", updated);
  renderInventory();
}


// =========================================================
// ADD / EDIT CAR POPUP
// =========================================================
const modal = document.getElementById("car-modal");
const carForm = document.getElementById("car-form");
let editingId = null;

function setupModal() {
  document.querySelectorAll("[data-add-car]").forEach(button => {
    button.addEventListener("click", () => openModal(null));
  });
  document.getElementById("modal-close").addEventListener("click", () => modal.close());
  document.getElementById("modal-cancel").addEventListener("click", () => modal.close());

  carForm.addEventListener("submit", event => {
    event.preventDefault();
    saveCarFromForm();
  });

  // brands, body types and fuels from the database
  const catalog = CATALOG;
  fillSelect(field("c-body"), catalog.bodyTypes);
  if (catalog.fuels.length) fillSelect(field("c-fuel"), catalog.fuels);
  const brandList = document.getElementById("brand-list");
  catalog.brands.forEach(brand => brandList.appendChild(Object.assign(make("option"), { value: brand })));

  field("c-brand").addEventListener("input", () => { fillModelList(); matchCatalogCar(); });
  field("c-model").addEventListener("input", matchCatalogCar);
  field("c-model").addEventListener("change", matchCatalogCar);
}

// the models of the chosen brand (from the database)
function catalogModels(brand) {
  return CATALOG.cars.filter(c => !c.listing && c.brand.toLowerCase() === brand.trim().toLowerCase());
}

function fillModelList() {
  const list = document.getElementById("model-list");
  list.innerHTML = "";
  const seen = new Set();
  catalogModels(field("c-brand").value).forEach(c => {
    if (seen.has(c.model)) return;
    seen.add(c.model);
    list.appendChild(Object.assign(make("option"), { value: c.model }));
  });
}

// brand + model found in the database: fill in its details
let matchedCarId = null;
function matchCatalogCar() {
  const hint = document.getElementById("catalog-hint");
  const model = field("c-model").value.trim().toLowerCase();
  const car = catalogModels(field("c-brand").value).find(c => c.model.toLowerCase() === model);

  if (!car) {
    matchedCarId = null;
    hint.textContent = "Not in our car database. You can still add it by filling in the details yourself.";
    hint.className = "catalog-hint";
    if (!field("c-brand").value.trim()) {
      hint.textContent = "Pick a brand and model from the list to fill in the details from our car database.";
    }
    return;
  }
  if (matchedCarId === car.id) return;
  matchedCarId = car.id;
  field("c-year").value = car.year || field("c-year").value;
  if ([...field("c-body").options].some(o => o.value === car.body)) field("c-body").value = car.body;
  if ([...field("c-fuel").options].some(o => o.value === car.fuel)) field("c-fuel").value = car.fuel;
  field("c-transmission").value = car.transmission;
  field("c-seats").value = car.seats;
  field("c-engine").value = car.engine || "";
  if (car.color) field("c-color").value = car.color;
  if (!field("c-description").value) field("c-description").value = car.description || "";
  setChecked("c-usage", car.usage);
  setChecked("c-strengths", car.strengths);
  hint.textContent = "Details filled in from our car database. Add your price, mileage and status.";
  hint.className = "catalog-hint found";
}

function field(id) {
  return document.getElementById(id);
}

function checkedValues(boxId) {
  return [...document.querySelectorAll("#" + boxId + " input:checked")].map(input => input.value);
}

function setChecked(boxId, values) {
  document.querySelectorAll("#" + boxId + " input").forEach(input => {
    input.checked = (values || []).indexOf(input.value) !== -1;
  });
}

function openModal(car) {
  editingId = car ? car.id : null;
  matchedCarId = car ? (car.car_id || null) : null;
  document.getElementById("modal-title").textContent = car ? "Edit car" : "Add a car";
  document.getElementById("car-message").textContent = "";
  document.getElementById("car-message").className = "form-message";

  const c = car || {
    brand: "", model: "", year: new Date().getFullYear(), price: "", condition: "used", body: "sedan",
    fuel: "petrol", transmission: "automatic", seats: 5, mileage: 0, city: "Cairo", color: "#2f5bea",
    engine: "", status: "active", usage: ["city"], strengths: [], description: ""
  };

  field("c-brand").value = c.brand;
  field("c-model").value = c.model;
  field("c-year").value = c.year;
  field("c-price").value = c.price;
  field("c-condition").value = c.condition;
  field("c-body").value = c.body;
  field("c-fuel").value = c.fuel;
  field("c-transmission").value = c.transmission;
  field("c-seats").value = c.seats;
  field("c-mileage").value = c.mileage;
  field("c-city").value = c.city;
  field("c-color").value = c.color;
  field("c-engine").value = c.engine || "";
  field("c-status").value = c.status;
  field("c-description").value = c.description || "";
  setChecked("c-usage", c.usage);
  setChecked("c-strengths", c.strengths);

  fillModelList();
  const hint = document.getElementById("catalog-hint");
  hint.textContent = matchedCarId
    ? "Linked to a car in our database."
    : "Pick a brand and model from the list to fill in the details from our car database.";
  hint.className = "catalog-hint" + (matchedCarId ? " found" : "");

  modal.showModal();
  field("c-brand").focus();
}

function saveCarFromForm() {
  const message = document.getElementById("car-message");
  const brand = field("c-brand").value.trim();
  const model = field("c-model").value.trim();
  const year = Number(field("c-year").value);
  const price = Number(field("c-price").value);

  let error = "";
  if (!brand || !model) error = "Enter the brand and the model.";
  else if (!year || year < 1990 || year > 2027) error = "Enter a year between 1990 and 2027.";
  else if (!price || price < 10000) error = "Enter a price of at least EGP 10,000.";

  if (error) {
    message.textContent = error;
    message.className = "form-message error";
    return;
  }

  const current = getUser();
  const car = {
    id: editingId || "listing-" + Date.now(),
    car_id: matchedCarId,     // the car in the database (null = not in the database)
    listing: true,
    owner: current.email,
    sellerName: current.name,
    sellerEmail: current.email,
    brand: brand,
    model: model,
    name: brand + " " + model,
    year: year,
    price: price,
    condition: field("c-condition").value,
    body: field("c-body").value,
    fuel: field("c-fuel").value,
    transmission: field("c-transmission").value,
    seats: Number(field("c-seats").value) || 5,
    mileage: Number(field("c-mileage").value) || 0,
    city: field("c-city").value,
    color: field("c-color").value,
    engine: field("c-engine").value.trim(),
    status: field("c-status").value,
    usage: checkedValues("c-usage"),
    strengths: checkedValues("c-strengths"),
    description: field("c-description").value.trim(),
    createdAt: new Date().toISOString()
  };

  let list = getListings();
  if (editingId) {
    const old = list.find(c => c.id === editingId);
    car.createdAt = old ? old.createdAt : car.createdAt;
    list = list.map(c => c.id === editingId ? car : c);
    syncWithServer(ENDPOINTS.showroomCars + "/" + encodeURIComponent(editingId), "PUT", car);
  } else {
    list.push(car);
    syncWithServer(ENDPOINTS.showroomCars, "POST", car);
  }
  saveListings(list);

  modal.close();
  showToast(editingId ? "Car updated" : "Car added to your inventory");
  showSection(location.hash.slice(1) || "overview");
}


// =========================================================
// SAVED CARS
// =========================================================
function renderSaved() {
  const grid = document.getElementById("saved-grid");
  grid.innerHTML = "";
  const cars = getSaved().map(findCar).filter(Boolean);
  cars.forEach(car => grid.appendChild(buildCarCard(car)));
  document.getElementById("saved-empty").hidden = cars.length > 0;
}

// a heart clicked on this page: refresh the list
document.addEventListener("click", event => {
  if (event.target.closest(".save-btn") && location.hash === "#saved") {
    setTimeout(renderSaved, 0);
  }
});


// =========================================================
// QUIZ HISTORY
// =========================================================
function renderHistory() {
  const body = document.getElementById("history-body");
  body.innerHTML = "";
  const history = getJSON("quizHistory", []);
  document.getElementById("history-empty").hidden = history.length > 0;

  history.forEach(entry => {
    const row = make("tr");
    row.appendChild(make("td", "", formatDate(entry.date)));
    row.appendChild(make("td", "", entry.profile.budget_max < BUDGET_ANY ? formatPrice(entry.profile.budget_max) : "Any"));

    const usage = Array.isArray(entry.profile.usage) ? entry.profile.usage : [entry.profile.usage];
    row.appendChild(make("td", "", usage.map(u => label("usage", u)).join(", ")));

    const best = make("td");
    if (entry.top[0]) {
      best.appendChild(make("strong", "", entry.top[0].name));
      best.appendChild(document.createTextNode(" · " + entry.top[0].score + "%"));
    } else {
      best.textContent = "-";
    }
    row.appendChild(best);

    // open these answers again on the results page
    const actionCell = make("td");
    const open = make("button", "btn btn-light btn-sm", "View results");
    open.type = "button";
    open.addEventListener("click", () => {
      setJSON("quizAnswers", entry.profile);
      if (entry.raw) setJSON("quizRaw", entry.raw);
      localStorage.removeItem("quizSubmission");
      window.location.href = "results.html";
    });
    actionCell.appendChild(open);
    row.appendChild(actionCell);

    body.appendChild(row);
  });
}


// =========================================================
// PROFILE
// =========================================================
function renderProfile() {
  const current = getUser();
  field("p-name").value = current.name;
  field("p-email").value = current.email;
  field("p-role").value = current.role;
}

function setupProfile() {
  document.getElementById("profile-form").addEventListener("submit", event => {
    event.preventDefault();
    const message = document.getElementById("profile-message");
    const name = field("p-name").value.trim();
    if (name.length < 2) {
      message.textContent = "Enter your name.";
      message.className = "form-message error";
      return;
    }

    // the role is decided by the backend, so only the name can change here
    const current = Object.assign(getUser(), { name: name });
    setJSON("user", current);
    syncWithServer(ENDPOINTS.me, "PUT", { name: current.name });

    message.textContent = "Saved.";
    message.className = "form-message success";
    renderUserBox();
    renderHeader();   // update the name in the navbar
  });

  document.getElementById("logout-btn").addEventListener("click", logout);

  document.getElementById("clear-btn").addEventListener("click", () => {
    if (confirm("Remove your saved cars, quiz history and your listings from this browser? This cannot be undone.")) {
      const email = getUser().email;
      ["savedCars", "quizHistory", "quizAnswers", "quizRaw"].forEach(key => localStorage.removeItem(key));
      saveListings(getListings().filter(car => car.owner !== email));
      showToast("Your data was cleared");
      renderProfile();
    }
  });
}


// =========================================================
// GO (at the end, so every function and variable above exists)
// =========================================================
if (!user) {
  document.getElementById("locked").hidden = false;
} else {
  document.getElementById("dash").hidden = false;
  // cars, brands and types from the database first
  loadCatalog().then(startDashboard);
}
