// =========================================================
// car.js - the car details page:  car.html?id=toyota-yaris-2023
// Backend: GET /cars/:id  -> one car
// =========================================================

const carId = new URLSearchParams(window.location.search).get("id");
// opened from the quiz results? (car.html?id=..&from=results)
const fromResults = new URLSearchParams(window.location.search).get("from") === "results";
const statusBox = document.getElementById("status");
const detailBox = document.getElementById("car-detail");

// colours for the "Preview colour" buttons
const PREVIEW_COLOURS = ["#e8e8ea", "#111827", "#9aa3ad", "#1f3f8f", "#c8102e", "#2d6a4f"];


// ---------- MESSAGE (not found) ----------
function showMessage(title, text) {
  statusBox.innerHTML = "";
  statusBox.appendChild(make("h2", "", title));
  statusBox.appendChild(make("p", "", text));
  const link = make("a", "btn", "Browse cars");
  link.href = "cars.html";
  statusBox.appendChild(link);
}

// the city picked in the quiz (for the dealers link)
function getSavedCity() {
  const saved = getJSON("quizAnswers", null);
  return (saved && saved.city) ? saved.city : "all";
}

function fillList(listId, tags, texts) {
  const list = document.getElementById(listId);
  (tags || []).forEach(tag => {
    if (texts[tag]) {
      list.appendChild(make("li", "", texts[tag]));
    }
  });
  if (!list.children.length) {
    list.appendChild(make("li", "", "Everyday driving"));
  }
}


// ---------- MONTHLY PAYMENT ----------
// standard loan formula: P * r / (1 - (1 + r)^-n)
function monthlyPayment(price, downPercent, months, yearlyRate) {
  const loan = price * (1 - downPercent / 100);
  const r = yearlyRate / 100 / 12;
  if (loan <= 0) return 0;
  if (r === 0) return loan / months;
  return loan * r / (1 - Math.pow(1 + r, -months));
}

function setupFinance(car) {
  const down = document.getElementById("down");
  const term = document.getElementById("term");
  const rate = document.getElementById("rate");

  function update() {
    const downPercent = Number(down.value);
    const value = monthlyPayment(car.price, downPercent, Number(term.value), Number(rate.value));
    document.getElementById("down-value").textContent =
      downPercent + "% (" + formatPrice(car.price * downPercent / 100) + ")";
    document.getElementById("monthly").textContent = formatPrice(value) + " / mo";

    const monthlyLine = document.getElementById("car-monthly");
    monthlyLine.textContent = "";
    monthlyLine.appendChild(document.createTextNode("or about "));
    monthlyLine.appendChild(make("strong", "", formatPrice(value) + " / month"));
    monthlyLine.appendChild(document.createTextNode(" with " + downPercent + "% down"));
  }

  [down, term, rate].forEach(input => input.addEventListener("input", update));
  update();
}


// ---------- PICTURE + COLOUR BUTTONS ----------
function setupGallery(car) {
  const photo = document.getElementById("main-photo");
  const credit = photoCredit(car);
  photo.appendChild(carImage(car));
  if (credit) photo.appendChild(credit);

  const swatches = document.getElementById("swatches");
  const colours = [car.color].concat(PREVIEW_COLOURS.filter(c => c !== car.color)).slice(0, 6);

  colours.forEach((colour, i) => {
    const swatch = make("button", "swatch" + (i === 0 ? " active" : ""));
    swatch.type = "button";
    swatch.style.backgroundColor = colour;
    swatch.setAttribute("aria-label", "Preview colour " + (i + 1));
    swatch.addEventListener("click", () => {
      swatches.querySelectorAll(".swatch").forEach(s => s.classList.remove("active"));
      swatch.classList.add("active");
      photo.innerHTML = "";
      // the first button brings back the real photo
      if (i === 0) {
        photo.appendChild(carImage(car));
        if (credit) photo.appendChild(credit);
      } else {
        photo.appendChild(carImage(Object.assign({}, car, { color: colour, image: null, listing: true })));
      }
    });
    swatches.appendChild(swatch);
  });
}


// ---------- PRICE CHART ----------
function setupChart(car) {
  const all = getAllCars();
  let similar = all.filter(c => c.body === car.body && c.id !== car.id);
  if (similar.length < 3) {
    // not enough of the same type: use the closest prices instead
    similar = all.filter(c => c.id !== car.id)
      .sort((a, b) => Math.abs(a.price - car.price) - Math.abs(b.price - car.price));
  }
  const rows = similar.slice(0, 5).concat([car]).sort((a, b) => a.price - b.price);
  const highest = Math.max(...rows.map(c => c.price));

  const average = similar.slice(0, 5).reduce((sum, c) => sum + c.price, 0) / Math.max(1, similar.slice(0, 5).length);
  const difference = car.price - average;
  document.getElementById("chart-sub").textContent =
    Math.abs(difference) < 25000
      ? "About the same as the average of these cars."
      : formatPrice(Math.abs(difference)) + (difference < 0 ? " cheaper" : " more expensive") + " than the average of these cars.";

  const chart = document.getElementById("price-chart");
  rows.forEach(c => {
    const row = make("div", "bar-row" + (c.id === car.id ? " current" : ""));
    const name = make("a", "bar-name", c.name);
    name.href = "car.html?id=" + encodeURIComponent(c.id);
    row.appendChild(name);
    const track = make("div", "bar-track");
    const fill = make("div", "bar-fill", formatPrice(c.price));
    fill.style.width = Math.max(18, c.price / highest * 100) + "%";
    track.appendChild(fill);
    row.appendChild(track);
    chart.appendChild(row);
  });
}


// ---------- SHOW THE CAR ----------
function showCar(car) {
  document.title = car.name + " - CarMatch";

  // breadcrumb: Home / Cars / Toyota / Toyota Yaris
  const crumbs = document.getElementById("breadcrumb");
  if (fromResults) {
    // Home / Your results / Toyota / Toyota Yaris
    const second = crumbs.querySelectorAll("a")[1];
    second.textContent = "Your results";
    second.href = "results.html";
  }
  const brandLink = make("a", "", car.brand);
  brandLink.href = "cars.html?brand=" + encodeURIComponent(car.brand);
  crumbs.appendChild(document.createTextNode(" / "));
  crumbs.appendChild(brandLink);
  crumbs.appendChild(document.createTextNode(" / "));
  crumbs.appendChild(make("span", "", car.name));

  const conditionBadge = document.getElementById("car-condition");
  conditionBadge.textContent = label("condition", car.condition);
  if (car.condition !== "new") conditionBadge.classList.add("grey");

  document.getElementById("car-name").textContent = car.name;
  document.getElementById("car-sub").textContent =
    car.year + " · " + label("body", car.body) + (car.engine ? " · " + car.engine : "");
  document.getElementById("car-price").textContent = formatPrice(car.price);

  // 4 small boxes
  const quick = document.getElementById("quick-specs");
  [
    ["Mileage", car.mileage ? formatKm(car.mileage) : "0 km"],
    ["Fuel", label("fuel", car.fuel)],
    ["Gearbox", label("transmission", car.transmission)],
    ["Seats", car.seats]
  ].forEach(([name, value]) => {
    const box = make("div");
    box.appendChild(make("span", "", name));
    box.appendChild(make("strong", "", value));
    quick.appendChild(box);
  });

  // spec list
  const isElectric = car.fuel === "electric";
  const specs = [
    ["Brand", car.brand],
    ["Model", car.model],
    ["Year", car.year],
    ["Condition", label("condition", car.condition)],
    ["Body type", label("body", car.body)],
    ["Seats", car.seats],
    ["Engine", car.engine || "-"],
    ["Power", car.horsepower ? car.horsepower + " hp" : "-"],
    ["Fuel", label("fuel", car.fuel)],
    ["Gearbox", label("transmission", car.transmission)],
    [isElectric ? "Energy use" : "Fuel use", car.consumption ? car.consumption + (isElectric ? " kWh/100km" : " L/100km") : "-"],
    ["Mileage", car.mileage ? formatKm(car.mileage) : "0 km"]
  ];
  const specGrid = document.getElementById("spec-grid");
  specs.forEach(([name, value]) => {
    const row = make("div");
    row.appendChild(make("span", "", name));
    row.appendChild(make("strong", "", value));
    specGrid.appendChild(row);
  });

  document.getElementById("car-description").textContent =
    car.description || "A " + car.year + " " + car.name + " in " + car.condition + " condition.";
  fillList("best-for", car.usage, usageText);
  fillList("strengths", car.strengths, priorityText);

  setupGallery(car);
  setupFinance(car);
  setupChart(car);

  // buttons
  const actions = document.getElementById("car-actions");
  actions.appendChild(makeSaveButton(car.id));
  // Compare: with your other matches (from results) or with any car (browsing)
  actions.insertBefore(makeCompareButton(car, fromResults ? "results" : "browse"), document.getElementById("share-btn"));

  const dealersLink = document.getElementById("dealers-link");
  if (car.listing) {
    // a car added by a seller: show the seller instead of dealers
    dealersLink.remove();
    const box = document.getElementById("seller-box");
    box.appendChild(make("span", "", "Sold by"));
    box.appendChild(make("strong", "", car.sellerName || "Private seller"));
    box.appendChild(make("p", "", (car.city || "") + (car.sellerEmail ? " · " + car.sellerEmail : "")));
    box.hidden = false;
  } else {
    dealersLink.href = "dealers.html?car=" + encodeURIComponent(car.id) +
                       "&city=" + encodeURIComponent(getSavedCity());
  }

  document.getElementById("share-btn").addEventListener("click", () => {
    navigator.clipboard.writeText(window.location.href)
      .then(() => showToast("Link copied"))
      .catch(() => showToast("Copy the address from the address bar"));
  });

  // similar cars (same type, close price)
  const similar = getAllCars()
    .filter(c => c.id !== car.id && (c.body === car.body || Math.abs(c.price - car.price) < 6000))
    .sort((a, b) => Math.abs(a.price - car.price) - Math.abs(b.price - car.price))
    .slice(0, 4);
  if (similar.length) {
    const grid = document.getElementById("similar");
    similar.forEach(c => grid.appendChild(buildCarCard(c)));
    document.getElementById("similar-section").hidden = false;
  }

  statusBox.hidden = true;
  detailBox.hidden = false;
}


// ---------- START ----------
// GET /api/cars/:id gives the full details; the catalog (all cars from the
// database) is used for the price chart and "similar cars".
if (!carId) {
  showMessage("No car selected", "Open a car from the results or the browse page.");
} else {
  loadCatalog().then(catalog => {
    const knownCar = findCar(carId);

    // showroom listings only live in this browser, so no need to ask the backend
    if (knownCar && knownCar.listing) {
      showCar(knownCar);
      return;
    }

    apiRequest(ENDPOINTS.cars + "/" + encodeURIComponent(carId))
      .then(data => showCar(normalizeCar(data.car || data)))
      .catch(() => {
        if (knownCar) {
          if (!catalog.fromDatabase) document.getElementById("demo-note").hidden = false;
          showCar(knownCar);
        } else {
          showMessage("Car not found", "This car is not in our list. Try browsing all cars.");
        }
      });
  });
}
