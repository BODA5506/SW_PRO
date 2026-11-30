// ---------- GET THE ELEMENTS WE NEED ----------
var statusBox = document.getElementById("status");
var detailBox = document.getElementById("car-detail");

// words for showing the values nicely
var fuelLabels = { petrol: "Petrol", diesel: "Diesel", hybrid: "Hybrid", electric: "Electric" };
var gearLabels = { automatic: "Automatic", manual: "Manual" };
var conditionLabels = { new: "New", used: "Used" };

// which car? it is written in the address: car.html?id=toyota-yaris-2023
var params = new URLSearchParams(window.location.search);
var carId = params.get("id");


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


// ---------- SHOW A MESSAGE (error / not found) ----------
function showMessage(title, text) {
  statusBox.innerHTML = "";
  statusBox.appendChild(make("h2", "", title));
  statusBox.appendChild(make("p", "", text));

  var link = make("a", "btn", "Take the quiz");
  link.href = "quiz.html";
  statusBox.appendChild(link);
}


// ---------- FIND THE CAR IN THE SAMPLE LIST ----------
function findMockCar(id) {
  for (var i = 0; i < mockCars.length; i++) {
    if (mockCars[i].id === id) {
      return mockCars[i];
    }
  }
  return null;
}


// ---------- THE CITY THE PERSON PICKED IN THE QUIZ ----------
function getSavedCity() {
  try {
    var saved = JSON.parse(localStorage.getItem("quizAnswers"));
    if (saved && saved.city) {
      return saved.city;
    }
  } catch (error) {
    // nothing saved, we use "all" below
  }
  return "all";
}


// ---------- FILL A LIST WITH TEXTS ----------
// tags = ["city", "highway"], texts = the sentences (from mock-cars.js)
function fillList(listId, tags, texts) {
  var list = document.getElementById(listId);
  for (var i = 0; i < tags.length; i++) {
    if (texts[tags[i]]) {
      list.appendChild(make("li", "", texts[tags[i]]));
    }
  }
}


// ---------- SHOW THE CAR ON THE PAGE ----------
function showCar(car) {
  document.title = car.name + " - CarMatch";

  document.getElementById("car-condition").textContent =
    conditionLabels[car.condition] + " - " + car.year;
  document.getElementById("car-name").textContent = car.name;
  document.getElementById("car-price").textContent = "$" + car.price.toLocaleString();

  // photo (images/cars/<id>.jpg), with a dark gradient if there is no photo
  document.getElementById("car-photo").style.backgroundImage =
    "url('images/cars/" + car.id + ".jpg'), linear-gradient(135deg, #2a2a2a, #111)";

  // spec table rows
  var rows = [
    ["Year", car.year],
    ["Condition", conditionLabels[car.condition]],
    ["Seats", car.seats],
    ["Fuel", fuelLabels[car.fuel]],
    ["Gearbox", gearLabels[car.transmission]]
  ];
  var body = document.getElementById("spec-body");
  for (var i = 0; i < rows.length; i++) {
    var row = make("tr");
    row.appendChild(make("th", "", rows[i][0]));
    row.appendChild(make("td", "", rows[i][1]));
    body.appendChild(row);
  }

  // usageText and priorityText come from mock-cars.js
  fillList("best-for", car.usage, usageText);
  fillList("strengths", car.strengths, priorityText);

  // the "Find dealers" button remembers the car and the city
  document.getElementById("dealers-link").href =
    "dealers.html?car=" + encodeURIComponent(car.id) +
    "&city=" + encodeURIComponent(getSavedCity());

  statusBox.style.display = "none";
  detailBox.hidden = false;
}


// ---------- START ----------
if (!carId) {
  showMessage("No car selected", "Open a car from your results page.");
} else {
  // ask the backend; if it is not running yet, use the sample cars
  fetch("/api/cars/" + encodeURIComponent(carId))
    .then(function (response) {
      if (!response.ok) {
        throw new Error("Backend error");
      }
      return response.json();
    })
    .then(showCar)
    .catch(function () {
      var car = findMockCar(carId);
      if (car) {
        showCar(car);
      } else {
        showMessage("Car not found", "This car is not in our list. Take the quiz to see your matches.");
      }
    });
}