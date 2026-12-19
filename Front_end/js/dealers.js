// ---------- READ THE ADDRESS: dealers.html?car=...&city=... ----------
var params = new URLSearchParams(window.location.search);
var carId = params.get("car");
var startCity = params.get("city") || "all";

// ---------- GET THE ELEMENTS WE NEED ----------
var citySelect = document.getElementById("city-select");
var titleBox = document.getElementById("dealers-title");
var subBox = document.getElementById("dealers-sub");
var listBox = document.getElementById("dealer-list");

// find the car name (if a car was chosen)
var carName = "";
if (carId) {
  for (var i = 0; i < mockCars.length; i++) {
    if (mockCars[i].id === carId) {
      carName = mockCars[i].name;
    }
  }
  // unknown car id = show all dealers
  if (carName === "") {
    carId = null;
  }
}


// ---------- SMALL HELPER: make an element ----------
function make(tag, className, text) {
  var element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}


// ---------- SET UP THE MAP ----------
// "map" is the id of the <div> in dealers.html
var map = L.map("map").setView([30.0444, 31.2357], 10);

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

// a layer that holds all pins, so we can remove them all at once
var markerLayer = L.layerGroup().addTo(map);

// remember each pin by dealer id, so a click on the list can open it
var markers = {};


// ---------- WHICH DEALERS TO SHOW ----------
// LATER: replace mockDealers with fetch("/api/dealers?car=" + carId)
function getDealers(city) {
  var found = [];
  for (var i = 0; i < mockDealers.length; i++) {
    var dealer = mockDealers[i];

    // skip dealers that do not have the chosen car
    if (carId && dealer.cars.indexOf(carId) === -1) {
      continue;
    }
    // skip dealers in other cities
    if (city !== "all" && dealer.city !== city) {
      continue;
    }
    found.push(dealer);
  }
  return found;
}


// ---------- TEXT UNDER THE TITLE ----------
function updateText(count, city) {
  titleBox.textContent = carName ? "Dealers with the " + carName : "All dealers";

  var where = (city === "all") ? "all cities" : city;
  var word = (count === 1) ? " dealer" : " dealers";
  subBox.textContent = count + word + " in " + where + ".";
}


// ---------- HIGHLIGHT ONE DEALER IN THE LIST ----------
function highlight(dealerId) {
  var items = listBox.querySelectorAll(".dealer-item");
  for (var i = 0; i < items.length; i++) {
    if (items[i].getAttribute("data-id") === dealerId) {
      items[i].classList.add("active");
      items[i].scrollIntoView({ block: "nearest" });
    } else {
      items[i].classList.remove("active");
    }
  }
}


// ---------- ADD ONE PIN TO THE MAP ----------
// (a separate function, so each pin remembers its own dealer)
function addMarker(dealer) {
  var marker = L.marker([dealer.lat, dealer.lng]).addTo(markerLayer);

  // the little window that opens on the pin
  var popup = make("div");
  popup.appendChild(make("strong", "", dealer.name));
  popup.appendChild(make("br"));
  popup.appendChild(document.createTextNode(dealer.address));
  popup.appendChild(make("br"));
  popup.appendChild(document.createTextNode(dealer.phone));
  marker.bindPopup(popup);

  // click on the pin = highlight it in the list
  marker.on("click", function () {
    highlight(dealer.id);
  });

  markers[dealer.id] = marker;
}


// ---------- BUILD ONE ITEM IN THE LIST ----------
function buildItem(dealer) {
  var item = make("button", "dealer-item");
  item.type = "button";
  item.setAttribute("data-id", dealer.id);

  item.appendChild(make("strong", "", dealer.name));
  item.appendChild(make("span", "", dealer.area + ", " + dealer.city));
  item.appendChild(make("span", "", dealer.address));
  item.appendChild(make("span", "", dealer.phone));

  // click on the list = move the map and open the pin
  item.addEventListener("click", function () {
    map.setView([dealer.lat, dealer.lng], 15);
    markers[dealer.id].openPopup();
    highlight(dealer.id);
  });

  return item;
}


// ---------- SHOW THE DEALERS FOR A CITY ----------
function showDealers(city) {
  var dealers = getDealers(city);

  // clear the old pins and the old list
  markerLayer.clearLayers();
  markers = {};
  listBox.innerHTML = "";

  updateText(dealers.length, city);

  if (dealers.length === 0) {
    listBox.appendChild(make("p", "empty-message",
      "No dealers have this car here. Try another city."));
    return;
  }

  var points = [];
  for (var i = 0; i < dealers.length; i++) {
    points.push([dealers[i].lat, dealers[i].lng]);
    addMarker(dealers[i]);
    listBox.appendChild(buildItem(dealers[i]));
  }

  // zoom the map so every pin is visible
  map.fitBounds(points, { padding: [40, 40], maxZoom: 14 });
}


// ---------- WHEN THE CITY CHANGES ----------
citySelect.addEventListener("change", function () {
  showDealers(citySelect.value);
});


// ---------- START ----------
citySelect.value = startCity;
if (citySelect.value === "") {
  citySelect.value = "all";
}
showDealers(citySelect.value);