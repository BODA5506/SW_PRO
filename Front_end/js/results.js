// ---------- GET THE ELEMENTS WE NEED ----------
var statusBox = document.getElementById("status");
var resultsBox = document.getElementById("results");
var chipsBox = document.getElementById("answer-chips");
var demoNote = document.getElementById("demo-note");

// words for showing the answers nicely
var seatsLabels = { 2: "1 - 2 people", 4: "3 - 4 people", 5: "5 people", 7: "6 or more people" };
var usageLabels = { city: "City driving", highway: "Highway driving", offroad: "Off-road", work: "For work" };
var fuelLabels = { petrol: "Petrol", diesel: "Diesel", hybrid: "Hybrid", electric: "Electric", any: "Any fuel" };
var gearLabels = { automatic: "Automatic", manual: "Manual", any: "Any gearbox" };
var priorityLabels = {
  fuel_economy: "Fuel economy first",
  comfort: "Comfort first",
  performance: "Performance first",
  safety: "Safety first",
  low_maintenance: "Low maintenance first"
};
var conditionLabels = { new: "New", used: "Used", any: "New or used" };


// ---------- SMALL HELPER: make an element ----------
// (we build the cards with textContent, so no text from the
//  backend can ever run as HTML)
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


// ---------- READ THE ANSWERS SAVED BY THE QUIZ ----------
function getAnswers() {
  try {
    return JSON.parse(localStorage.getItem("quizAnswers"));
  } catch (error) {
    return null;
  }
}


// ---------- SHOW A MESSAGE (error / empty) ----------
function showMessage(title, text) {
  statusBox.innerHTML = "";
  statusBox.appendChild(make("h2", "", title));
  statusBox.appendChild(make("p", "", text));

  var link = make("a", "btn", "Take the quiz");
  link.href = "quiz.html";
  statusBox.appendChild(link);
}


// ---------- THE TAGS UNDER THE TITLE ----------
function showChips(a) {
  var tags = [
    "Up to $" + a.budget_max.toLocaleString(),
    seatsLabels[a.seats],
    usageLabels[a.usage],
    fuelLabels[a.fuel],
    gearLabels[a.transmission],
    conditionLabels[a.condition],
    priorityLabels[a.priority],
    a.city
  ];

  for (var i = 0; i < tags.length; i++) {
    chipsBox.appendChild(make("span", "chip", tags[i]));
  }
}


// ---------- BUILD ONE CAR CARD ----------
function buildCard(car, position, city) {
  var card = make("article", "result-card");
  if (position === 0) {
    card.classList.add("best");
  }

  // photo area (with the rank on top)
  var image = make("div", "car-image");
  image.style.backgroundImage = "url('images/cars/" + car.id + ".jpg'), " +
                                "linear-gradient(135deg, #2a2a2a, #111)";
  image.appendChild(make("span", "rank", position === 0 ? "Best match" : "#" + (position + 1)));
  card.appendChild(image);

  var body = make("div", "card-body");

  // name + score
  var top = make("div", "card-top");
  var titleBox = make("div");
  titleBox.appendChild(make("h2", "car-name", car.name));
  titleBox.appendChild(make("p", "car-meta", car.year + " - " + conditionLabels[car.condition]));
  top.appendChild(titleBox);

  var score = make("div", "score");
  score.appendChild(make("strong", "", car.score + "%"));
  score.appendChild(make("span", "", "match"));
  top.appendChild(score);
  body.appendChild(top);

  // price + specs
  body.appendChild(make("p", "car-price", "$" + car.price.toLocaleString()));

  var specs = make("div", "specs");
  specs.appendChild(make("span", "", car.seats + " seats"));
  specs.appendChild(make("span", "", fuelLabels[car.fuel]));
  specs.appendChild(make("span", "", gearLabels[car.transmission]));
  body.appendChild(specs);

  // why this car
  var why = make("div", "why");
  why.appendChild(make("h3", "", "Why this car"));
  var list = make("ul");
  for (var i = 0; i < car.reasons.length; i++) {
    list.appendChild(make("li", "", car.reasons[i]));
  }
  why.appendChild(list);
  body.appendChild(why);

  // buttons (car.html and dealers.html are the next pages to build)
  var buttons = make("div", "card-buttons");

  var details = make("a", "btn btn-outline", "Details");
  details.href = "car.html?id=" + encodeURIComponent(car.id);
  buttons.appendChild(details);

  var dealers = make("a", "btn", "Find dealers");
  dealers.href = "dealers.html?car=" + encodeURIComponent(car.id) +
                 "&city=" + encodeURIComponent(city);
  buttons.appendChild(dealers);

  body.appendChild(buttons);
  card.appendChild(body);
  return card;
}


// ---------- SHOW THE RESULTS ----------
function showResults(cars, city) {
  if (!cars || cars.length === 0) {
    showMessage("No cars match these answers",
                "Try a higher budget or fewer must-haves and take the quiz again.");
    return;
  }

  statusBox.style.display = "none";

  for (var i = 0; i < cars.length; i++) {
    resultsBox.appendChild(buildCard(cars[i], i, city));
  }
}


// ---------- START ----------
var answers = getAnswers();

if (!answers) {
  // nobody took the quiz yet (or the browser forgot the answers)
  document.querySelector(".results-head").style.display = "none";
  showMessage("No answers found", "Take the quiz first and we will find your cars.");
} else {
  showChips(answers);

  // ask the backend; if it is not running yet, use the sample cars
  // Backend should return: { "results": [ { id, name, year, condition,
  //   price, seats, fuel, transmission, score, reasons: [..] } ] }
  fetch("/api/recommend", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(answers)
  })
    .then(function (response) {
      if (!response.ok) {
        throw new Error("Backend error");
      }
      return response.json();
    })
    .then(function (data) {
      showResults(data.results, answers.city);
    })
    .catch(function () {
      demoNote.hidden = false;
      showResults(mockRecommend(answers), answers.city);
    });
}
