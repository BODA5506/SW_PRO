// =========================================================
// cars.js - the "Browse cars" page with filters
// Reads the address too: cars.html?brand=Kia&body=suv&max=30000
// =========================================================

const form = document.getElementById("filter-form");
const grid = document.getElementById("car-grid");
const countText = document.getElementById("result-count");
const emptyBox = document.getElementById("empty");
const sortSelect = document.getElementById("sort");
const maxSlider = document.getElementById("f-max");
const maxLabel = document.getElementById("max-label");

let cars = [];


// ---------- READ THE FILTERS ----------
function getFilters() {
  const fuels = [...form.querySelectorAll("input[name=fuel]:checked")].map(box => box.value);
  return {
    q: form.elements.q.value.trim().toLowerCase(),
    brand: form.elements.brand.value,
    body: form.elements.body.value,
    max: Number(maxSlider.value),
    fuels: fuels,
    transmission: form.elements.transmission.value,
    condition: form.elements.condition.value
  };
}

function passes(car, f) {
  if (f.q && (car.name + " " + car.brand + " " + car.model).toLowerCase().indexOf(f.q) === -1) return false;
  if (f.brand && car.brand !== f.brand) return false;
  if (f.body && car.body !== f.body) return false;
  if (f.max < Number(maxSlider.max) && car.price > f.max) return false;
  if (f.fuels.length && f.fuels.indexOf(car.fuel) === -1) return false;
  if (f.transmission && car.transmission !== f.transmission) return false;
  if (f.condition && car.condition !== f.condition) return false;
  return true;
}

function sortCars(list) {
  const how = sortSelect.value;
  return list.slice().sort((a, b) => {
    if (how === "price-asc") return a.price - b.price;
    if (how === "price-desc") return b.price - a.price;
    if (how === "year-desc") return b.year - a.year;
    return a.name.localeCompare(b.name);
  });
}


// ---------- SHOW THE CARS ----------
function render() {
  const f = getFilters();
  maxLabel.textContent = (f.max >= Number(maxSlider.max)) ? "Any" : formatPrice(f.max);

  const shown = sortCars(cars.filter(car => passes(car, f)));

  grid.innerHTML = "";
  shown.forEach(car => grid.appendChild(buildCarCard(car)));

  countText.textContent = shown.length + (shown.length === 1 ? " car" : " cars") + " found";
  emptyBox.hidden = shown.length > 0;
}


// ---------- FILL THE BRAND LIST AND READ THE ADDRESS ----------
function setup() {
  const brandSelect = form.elements.brand;
  fillSelect(brandSelect, CATALOG.brands);   // brands from the database

  const params = new URLSearchParams(window.location.search);
  if (params.get("brand")) brandSelect.value = params.get("brand");
  if (params.get("body")) form.elements.body.value = params.get("body");
  if (params.get("max")) maxSlider.value = params.get("max");
  if (params.get("q")) form.elements.q.value = params.get("q");

  render();
}

form.addEventListener("input", render);
form.addEventListener("change", render);
sortSelect.addEventListener("change", render);

// "reset" clears the inputs after this event, so we wait one moment
form.addEventListener("reset", () => setTimeout(render, 0));
document.getElementById("empty-reset").addEventListener("click", () => form.reset());


// ---------- START: cars, brands, types and fuels from the database ----------
loadCatalog().then(catalog => {
  cars = catalog.cars;
  if (!catalog.fromDatabase) {
    document.getElementById("demo-note").hidden = false;
  }

  fillSelect(form.elements.body, catalog.bodyTypes);

  const fuelBox = document.getElementById("f-fuels");
  catalog.fuels.forEach(fuel => {
    const labelBox = make("label");
    const box = make("input");
    box.type = "checkbox";
    box.name = "fuel";
    box.value = fuel.value;
    labelBox.appendChild(box);
    labelBox.appendChild(document.createTextNode(" " + fuel.label));
    fuelBox.appendChild(labelBox);
  });

  // the highest price in the database sets the end of the price slider
  const highest = Math.max(...cars.map(c => c.price), 0);
  if (highest > 0) {
    maxSlider.max = Math.ceil(highest / 100000) * 100000;
    maxSlider.value = maxSlider.max;
  }

  setup();
});
