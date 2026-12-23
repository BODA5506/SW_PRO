// =========================================================
// results.js - the recommended cars
//
// The answers go INTO the database, and the results come OUT of it:
//   1. POST /api/answers          { answers: [...] }   -> { session_id }
//   2. POST /api/recommendations  { session_id }       -> { results: [...] }
//      The backend reads the saved answers, scores every car in the
//      database (weighted algorithm) and sends back the best ones.
// If the backend is not running, we score the sample cars here
// (mockRecommend in mock-cars.js) so the page still works.
// =========================================================

const statusBox = document.getElementById("status");
const resultsBox = document.getElementById("results");
const chipsBox = document.getElementById("answer-chips");


// ---------- THE TAGS UNDER THE TITLE ----------
function showChips(a) {
  const tags = [];
  const list = value => (Array.isArray(value) ? value : [value]).filter(v => v && v !== "any");

  if (a.budget_max && a.budget_max < BUDGET_ANY) tags.push("Up to " + formatPrice(a.budget_max));
  if (a.seats > 1) tags.push(label("seats", a.seats));
  list(a.usage).forEach(u => tags.push(label("usage", u)));
  list(a.body).forEach(b => tags.push(label("body", b)));
  list(a.fuel).forEach(f => tags.push(label("fuel", f)));
  if (a.transmission && a.transmission !== "any") tags.push(label("transmission", a.transmission));
  if (a.condition && a.condition !== "any") tags.push(label("condition", a.condition));
  list(a.priorities).forEach(p => tags.push(label("priority", p) + " first"));
  if (a.city && a.city !== "all") tags.push(a.city);

  tags.forEach(text => chipsBox.appendChild(make("span", "chip", text)));
}


// ---------- WHICH SHOWROOMS HAVE THIS CAR ----------
function showroomText(car, city) {
  // from the backend: the showrooms that really have this car
  if (car.showrooms && car.showrooms.length) {
    const list = car.showrooms;
    const near = city && city !== "all" ? list.filter(d => (d.city || (d.showroom && d.showroom.city)) === city) : [];
    if (near.length) return "Available at " + near.length + (near.length === 1 ? " showroom" : " showrooms") + " in " + city;
    return "Available at " + list.length + (list.length === 1 ? " showroom" : " showrooms");
  }
  // offline: real brand showrooms from OpenStreetMap
  if (typeof mockDealers === "undefined") return null;
  const brandShops = mockDealers.filter(d => d.type !== "service" && showroomHasCar(d, car));
  if (!brandShops.length) return null;
  const near = city && city !== "all" ? brandShops.filter(d => d.city === city) : [];
  const where = near.length ? near : brandShops;
  return where.length + " " + car.brand + (where.length === 1 ? " showroom" : " showrooms") + (near.length ? " in " + city : " in Egypt");
}


// ---------- SCORE BREAKDOWN (explainable recommendation) ----------
function buildBreakdown(car) {
  if (!car.breakdown || !car.breakdown.length) return null;
  const details = make("details", "breakdown");
  details.appendChild(make("summary", "", "How we scored it"));
  car.breakdown.forEach(item => {
    const row = make("div", "breakdown-row");
    row.appendChild(make("span", "", item.category + " (" + Math.round(item.weight * 100) + "%)"));
    const track = make("div", "breakdown-track");
    const fill = make("div", "breakdown-fill");
    fill.style.width = Math.round(item.match * 100) + "%";
    track.appendChild(fill);
    row.appendChild(track);
    row.appendChild(make("b", "", Math.round(item.match * 100) + "%"));
    details.appendChild(row);
  });
  return details;
}


// ---------- ONE BIG RESULT CARD ----------
function buildResultCard(car, position, city) {
  const card = make("article", "result-card" + (position === 0 ? " best" : ""));
  const detailsUrl = "car.html?id=" + encodeURIComponent(car.id) + "&from=results";

  // rank + save
  const top = make("div", "result-top");
  top.appendChild(make("span", "rank", position === 0 ? "Best match" : "Match #" + (position + 1)));
  top.appendChild(makeSaveButton(car.id));
  card.appendChild(top);

  // photo
  const media = make("div", "result-media");
  const imageLink = make("a", "result-image");
  imageLink.href = detailsUrl;
  imageLink.appendChild(carImage(car));
  media.appendChild(imageLink);
  const credit = photoCredit(car);
  if (credit) media.appendChild(credit);
  card.appendChild(media);

  // name + score circle
  const title = make("div", "result-title");
  const nameBox = make("div");
  nameBox.appendChild(make("h2", "", car.name));
  nameBox.appendChild(make("p", "result-meta", car.year + " · " + label("condition", car.condition) + " · " + label("body", car.body)));
  title.appendChild(nameBox);

  const ring = make("div", "score-ring");
  ring.style.setProperty("--value", car.score || 0);
  ring.title = "How well this car fits your answers";
  ring.appendChild(make("span", "", (car.score || 0) + "%"));
  title.appendChild(ring);
  card.appendChild(title);

// Data coverage
if (car.dataCoverage !== null && car.dataCoverage !== undefined) {
  const coverage = make(
    "p",
    "data-coverage",
    "Data availability: " + car.dataCoverage + "%"
  );

  coverage.title = "How much information is available to evaluate this car";
  card.appendChild(coverage);
}

  const tags = make("div", "result-tags");
  [car.seats + " seats", label("fuel", car.fuel), label("transmission", car.transmission)]
    .forEach(text => tags.appendChild(make("span", "tag", text)));
  card.appendChild(tags);

  card.appendChild(make("p", "result-price", formatPrice(car.price)));
  const where = showroomText(car, city);
  if (where) card.appendChild(make("p", "result-where", where));
  if (car.description) card.appendChild(make("p", "result-desc", car.description));

  // why this car
  const why = make("div", "why");
  why.appendChild(make("h3", "", "Why this car"));
  const list = make("ul");
  (car.reasons || []).forEach(reason => list.appendChild(make("li", "", reason)));
  why.appendChild(list);
  card.appendChild(why);

  const breakdown = buildBreakdown(car);
  if (breakdown) card.appendChild(breakdown);

  // buttons
  const buttons = make("div", "result-buttons");
  const discover = make("a", "btn" + (position === 0 ? "" : " btn-dark"), "Discover the " + (car.model || car.name));
  discover.href = detailsUrl;
  buttons.appendChild(discover);

  const dealers = make("a", "btn btn-light", "Find showrooms" + (city && city !== "all" ? " in " + city : ""));
  dealers.href = "dealers.html?car=" + encodeURIComponent(car.id) + "&city=" + encodeURIComponent(city || "all");
  buttons.appendChild(dealers);
  card.appendChild(buttons);

  return card;
}


// ---------- MESSAGES ----------
function showMessage(title, text, linkText, linkHref) {
  statusBox.hidden = false;
  statusBox.innerHTML = "";
  statusBox.appendChild(make("h2", "", title));
  statusBox.appendChild(make("p", "", text));
  const link = make("a", "btn", linkText || "Take the quiz");
  link.href = linkHref || "quiz.html";
  statusBox.appendChild(link);
}


// ---------- SHOW THE RESULTS ----------
function showResults(cars, answers) {
  if (!cars || cars.length === 0) {
    showMessage("No cars match these answers",
                "Try a higher budget or fewer must-haves and take the quiz again.");
    return;
  }

  statusBox.hidden = true;
  cars.slice(0, 3).forEach((car, i) => resultsBox.appendChild(buildResultCard(car, i, answers.city)));

  const others = cars.slice(3, 6);
  if (others.length) {
    const moreGrid = document.getElementById("more-grid");
    others.forEach(car => moreGrid.appendChild(buildCarCard(car, { badge: car.score + "% match", from: "results" })));
    document.getElementById("more").hidden = false;
  }

  saveHistory(answers, cars.slice(0, 3));

  // the car page uses these to offer "compare with your other matches"
  setJSON("lastResults", cars.slice(0, 6).map(car => ({ id: String(car.id), score: car.score })));
}

// keep the last 10 quizzes for the dashboard
function saveHistory(answers, top) {
  const history = getJSON("quizHistory", []);
  const entry = {
    date: new Date().toISOString(),
    profile: answers,
    raw: getJSON("quizRaw", []),
    top: top.map(car => ({ id: car.id, name: car.name, score: car.score }))
  };
  const last = history[0];
  if (last && JSON.stringify(last.profile) === JSON.stringify(entry.profile)) {
    history[0] = entry;   // same answers (page refreshed): replace
  } else {
    history.unshift(entry);
  }
  setJSON("quizHistory", history.slice(0, 10));
}


// =========================================================
// TALK TO THE BACKEND
// =========================================================

// 1. save the answers in the database (only once per quiz)
async function saveAnswers(raw) {
  const saved = getJSON("quizSubmission", null);
  if (saved && saved.sessionId) return saved.sessionId;

  const data = await apiRequest(ENDPOINTS.answers, {
    method: "POST",
    body: JSON.stringify({ answers: raw })
  });
  const sessionId = data.session_id || data.sessionId || data.answer_set_id ||
                    data.questionnaire_id || data.id || (data.session && data.session.id) || null;
  setJSON("quizSubmission", { sessionId: sessionId, date: new Date().toISOString() });
  return sessionId;
}

// 2. ask the backend to rank the cars from the saved answers
async function getRecommendations(sessionId, raw) {
  const body = sessionId ? { session_id: sessionId } : { answers: raw };
  const data = await apiRequest(ENDPOINTS.recommendations, {
    method: "POST",
    body: JSON.stringify(body)
  });
  const list = Array.isArray(data) ? data : (data.results || data.recommendations || data.cars || []);
  return list.map(item => normalizeCar(item.car ? Object.assign({}, item.car, item, { car: undefined }) : item));
}

function useSampleResults(answers, reason) {
  console.warn("Using sample recommendations:", reason);
  document.getElementById("demo-note").hidden = false;
  showResults(mockRecommend(answers, 6), answers);
}


// =========================================================
// START
// =========================================================
const answers = getJSON("quizAnswers", null);
const rawAnswers = getJSON("quizRaw", []);

// ---------- LOGIN POP-UP (results are for logged-in users only) ----------
function showLoginGate() {
  statusBox.hidden = true;

  // three blurred "cards" behind the pop-up, so it feels like the results are right there
  for (let i = 0; i < 3; i++) {
    const card = make("article", "result-card teaser" + (i === 0 ? " best" : ""));
    card.setAttribute("aria-hidden", "true");
    card.appendChild(make("div", "teaser-image"));
    card.appendChild(make("div", "teaser-line wide"));
    card.appendChild(make("div", "teaser-line"));
    card.appendChild(make("div", "teaser-line short"));
    resultsBox.appendChild(card);
  }

  const gate = document.getElementById("login-gate");
  gate.hidden = false;
  document.body.classList.add("gate-open");
  document.getElementById("gate-login").focus();
}

if (!answers) {
  document.getElementById("results-head").querySelector("h1").textContent = "No answers yet";
  showMessage("No answers found", "Take the quiz first and we will find your cars.");
} else if (!isLoggedIn()) {
  // the answers stay saved; after logging in the person comes straight back here
  showChips(answers);
  showLoginGate();
} else {
  showChips(answers);

  (async () => {
    await loadCatalog();
    try {
      const sessionId = await saveAnswers(rawAnswers);
      const cars = await getRecommendations(sessionId, rawAnswers);
      showResults(cars, answers);
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        // the backend wants a logged-in user before saving answers
        showMessage("Log in to see your matches",
                    "Your answers are kept. Log in and we will save them and show your cars.",
                    "Log in", "login.html?next=results.html");
      } else {
        useSampleResults(answers, error.message);
      }
    }
  })();
}
