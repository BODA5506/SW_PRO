// =========================================================
// home.js - the home page
// =========================================================

// ---------- HERO PICTURE ----------
// A black BMW M4 Competition photo (set in index.html).
// If it cannot load (no internet), we show the drawing of a black car instead.
const heroCar = document.getElementById("hero-car");
heroCar.onerror = function () {
  heroCar.onerror = null;
  heroCar.src = carSvgUrl({ body: "sedan", color: "#2c2636" }, true);
};


// remove empty fields from the address (cars.html?brand=Kia instead of ?brand=Kia&body=&max=)
document.getElementById("search-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const params = new URLSearchParams();
  ["brand", "body", "max"].forEach(name => {
    const value = this.elements[name].value;
    if (value) {
      params.set(name, value);
    }
  });
  const query = params.toString();
  window.location.href = "cars.html" + (query ? "?" + query : "");
});


// ---------- SHOWROOM NUMBERS ----------
document.getElementById("stat-dealers").textContent = mockDealers.length;
document.getElementById("stat-cities").textContent = new Set(mockDealers.map(d => d.city)).size;


// ---------- PICTURES ON THE TYPE CARDS ----------
document.querySelectorAll(".type-card").forEach(card => {
  const drawing = carSvgUrl({ body: card.dataset.body, color: card.dataset.color }, false);
  card.querySelector(".type-image").style.backgroundImage = "url(\"" + drawing + "\")";
});


// ---------- FROM THE DATABASE: brands, types, number of cars, featured ----------
loadCatalog().then(catalog => {
  fillSelect(document.getElementById("search-brand"), catalog.brands);
  fillSelect(document.getElementById("search-body"), catalog.bodyTypes);
  document.getElementById("stat-cars").textContent = catalog.cars.length;

  // featured = cars marked "featured" in the database, else the newest 4
  // (fewer than 4 featured: the newest cars fill the rest)
  const newest = catalog.cars.slice().sort((a, b) => (b.year || 0) - (a.year || 0) || b.price - a.price);
  const featured = catalog.cars.filter(car => car.featured || car.is_featured)
    .concat(newest.filter(car => !(car.featured || car.is_featured)));
  const featuredBox = document.getElementById("featured");
  featured.slice(0, 4).forEach(car => featuredBox.appendChild(buildCarCard(car)));
});
