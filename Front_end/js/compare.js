// =========================================================
// compare.js - the Compare pop-up on the car details page
//
// Press "Compare" on a car page: that car is on the left, and you pick
// the car on the right. WHAT you can pick depends on how you got there:
//   car.html?id=..&from=results  -> your other quiz matches
//   any other way (browsing)      -> any car (similar ones first)
//
// Backend: nothing new is needed.
//   GET /api/cars/compare?ids=7,12  (optional, one request for both)
//   otherwise GET /api/cars/:id for each car
// =========================================================

let compareSlots = [null, null];   // [this car, the car to compare with]
let compareFrom = "browse";        // "results" or "browse"
let comparePageCar = null;         // the car of the page the pop-up was opened from        // from results: "Compare with other cars" was pressed
let compareDialog = null;

const COMPARE_SVG = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4L3 8l4 4"/><path d="M3 8h13"/><path d="M17 20l4-4-4-4"/><path d="M21 16H8"/></svg>';


// ---------- MONTHLY PAYMENT (same formula as the car page) ----------
function estimateMonthly(price) {
  const loan = price * 0.8;          // 20% down
  const r = 0.20 / 12;               // 20% a year
  const months = 60;
  return loan * r / (1 - Math.pow(1 + r, -months));
}

// ---------- THE SPECS WE COMPARE ----------
// better: "lower" or "higher" = we can say which car wins on this one
const COMPARE_SPECS = [
  { label: "Price", get: c => c.price, show: v => formatPrice(v), better: "lower" },
  { label: "Monthly payment*", get: c => Math.round(estimateMonthly(c.price)), show: v => formatPrice(v) + " / mo", better: "lower" },
  { label: "Year", get: c => Number(c.year) || null, better: "higher" },
  { label: "Condition", get: c => label("condition", c.condition) },
  { label: "Mileage", get: c => Number(c.mileage) || 0, show: v => formatKm(v), better: "lower" },
  { label: "Body type", get: c => label("body", c.body) },
  { label: "Seats", get: c => Number(c.seats) || null, better: "higher" },
  { label: "Fuel", get: c => label("fuel", c.fuel) },
  { label: "Gearbox", get: c => label("transmission", c.transmission) },
  { label: "Engine", get: c => c.engine || null },
  { label: "Power", get: c => Number(c.horsepower) || null, show: v => v + " hp", better: "higher" },
  { label: "Fuel use", get: c => Number(c.consumption) || null,
    show: (v, c) => v + (c.fuel === "electric" ? " kWh/100km" : " L/100km"), better: "lower",
    // litres and kWh cannot be compared
    comparable: (a, b) => (a.fuel === "electric") === (b.fuel === "electric") },
  { label: "Best for", get: c => (c.usage || []).map(u => label("usage", u)).join(", ") || null },
  { label: "Strengths", get: c => (c.strengths || []).map(s => label("priority", s)).join(", ") || null }
];


// ---------- GET THE CARS ----------
async function getCompareCars(ids) {
  try {
    const data = await apiRequest(ENDPOINTS.compare + "?ids=" + ids.map(encodeURIComponent).join(","));
    const list = listFrom(data, ["cars", "data", "results"]).map(normalizeCar);
    if (list.length === ids.length) {
      return ids.map(id => list.find(c => String(c.id) === String(id)) || null);
    }
  } catch (error) {
    // no compare route: ask for each car
  }
  return Promise.all(ids.map(async id => {
    try {
      const data = await apiRequest(ENDPOINTS.cars + "/" + encodeURIComponent(id));
      return normalizeCar(data.car || data);
    } catch (error) {
      return findCar(id);
    }
  }));
}

function winnerOf(spec, a, b) {
  if (!spec.better || !a || !b) return null;
  if (spec.comparable && !spec.comparable(a, b)) return null;
  const va = spec.get(a);
  const vb = spec.get(b);
  if (va === null || vb === null || va === vb) return null;
  const aBetter = spec.better === "lower" ? va < vb : va > vb;
  return aBetter ? 0 : 1;
}


// ---------- BUILD THE POP-UP (once) ----------
function buildCompareDialog() {
  const dialog = make("dialog", "compare-modal");
  dialog.setAttribute("aria-labelledby", "compare-title");

  const head = make("div", "compare-modal-head");
  const titles = make("div");
  titles.appendChild(make("span", "eyebrow", "Compare"));
  const h2 = make("h2");
  h2.id = "compare-title";
  h2.appendChild(document.createTextNode("Compare cars "));
  h2.appendChild(make("span", "metal-text", "side by side"));
  titles.appendChild(h2);
  head.appendChild(titles);

  const tools = make("div", "compare-tools");
  const toggle = make("label", "diff-toggle");
  const box = make("input");
  box.type = "checkbox";
  box.id = "only-diff";
  box.addEventListener("change", renderCompare);
  toggle.appendChild(box);
  toggle.appendChild(document.createTextNode(" Show only differences"));
  tools.appendChild(toggle);

  const close = make("button", "compare-close", "×");
  close.type = "button";
  close.setAttribute("aria-label", "Close compare");
  close.addEventListener("click", () => dialog.close());
  tools.appendChild(close);
  head.appendChild(tools);
  dialog.appendChild(head);

  const body = make("div", "compare-modal-body");
  const summary = make("div", "compare-summary");
  summary.id = "compare-summary";
  summary.hidden = true;
  body.appendChild(summary);
  const table = make("div", "compare-table");
  table.id = "compare-table";
  body.appendChild(table);
  body.appendChild(make("p", "compare-note", "* Monthly payment: estimate with 20% down, 60 months and 20% interest a year."));
  dialog.appendChild(body);

  // click on the dark area around the pop-up closes it
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => document.body.classList.remove("compare-open"));

  document.body.appendChild(dialog);
  return dialog;
}


// ---------- WHICH CARS CAN BE PICKED ----------

// the cars from the last quiz, best first: [{ id, score }]
// (backup: the quiz history on the dashboard, for results saved before)
function lastQuizResults() {
  let list = getJSON("lastResults", []);
  if (!list.length) {
    const history = getJSON("quizHistory", []);
    if (history[0] && history[0].top) list = history[0].top.map(t => ({ id: String(t.id), score: t.score }));
  }
  return list;
}

function withScore(entry) {
  const car = findCar(entry.id);
  return car ? Object.assign({}, car, { score: entry.score }) : null;
}

// from the results: the other 2 of your top 3 matches
function topMatches(keep) {
  const keepId = keep ? String(keep.id) : null;
  return lastQuizResults().slice(0, 3)
    .filter(r => String(r.id) !== keepId)
    .map(withScore)
    .filter(Boolean)
    .slice(0, 2);
}

// every car except "keep", the most similar to "base" first
function similarCars(keep, base) {
  const keepId = keep ? String(keep.id) : null;
  return getAllCars()
    .filter(c => String(c.id) !== keepId)
    .sort((a, b) => {
      const sameA = a.body === base.body ? 0 : 1;
      const sameB = b.body === base.body ? 0 : 1;
      return sameA - sameB || Math.abs(a.price - base.price) - Math.abs(b.price - base.price);
    });
}

// put the chosen car in column "index" (0 = left, 1 = right)
async function pickCompareCar(id, index) {
  const [picked] = await getCompareCars([id]);
  compareSlots[index] = picked;
  renderCompare();
}

// one car tile: photo + name (3 tiles per row)
function buildPickCard(car, index, onPick) {
  const button = make("button", "pick-tile");
  button.type = "button";
  button.title = "Compare with " + car.name;
  const photo = make("div", "pick-photo");
  photo.appendChild(carImage(car));
  if (car.score) photo.appendChild(make("b", "pick-score", car.score + "% match"));
  button.appendChild(photo);
  button.appendChild(make("strong", "", car.name));
  button.appendChild(make("span", "", car.year + " · " + formatPrice(car.price)));
  button.addEventListener("click", () => {
    if (onPick) onPick();
    pickCompareCar(car.id, index);
  });
  return button;
}

function buildPickGrid(cars, index, onPick) {
  const grid = make("div", "pick-grid");
  cars.forEach(car => grid.appendChild(buildPickCard(car, index, onPick)));
  return grid;
}

// the empty column: suggestions first, then "Pick another car"
function buildPicker(index) {
  const cell = make("div", "cmp-cell cmp-car empty");
  const keep = compareSlots[1 - index];
  const base = keep || comparePageCar;

  let title;
  let suggestions;
  if (compareFrom === "results") {
    title = "Your other top matches";
    suggestions = topMatches(keep);
  } else {
    title = "Similar cars";
    suggestions = similarCars(keep, base).slice(0, 3);
  }

  cell.appendChild(make("strong", "pick-title", title));
  if (suggestions.length) {
    const grid = buildPickGrid(suggestions, index);
    if (suggestions.length === 2) grid.classList.add("two");   // 2 bigger tiles
    cell.appendChild(grid);
  } else {
    cell.appendChild(make("p", "cmp-meta", "No other matches from your last quiz."));
  }

  // opens the second pop-up with every car
  const more = make("button", "btn btn-outline pick-more", "Pick another car →");
  more.type = "button";
  more.addEventListener("click", () => openCarPicker(index));
  cell.appendChild(more);
  return cell;
}


// =========================================================
// SECOND POP-UP: every car in a grid (your quiz matches included)
// =========================================================
let pickerDialog = null;

function openCarPicker(index) {
  if (pickerDialog) pickerDialog.remove();
  const dialog = make("dialog", "compare-modal picker-modal");
  dialog.setAttribute("aria-labelledby", "picker-title");
  pickerDialog = dialog;

  const head = make("div", "compare-modal-head");
  const titles = make("div");
  titles.appendChild(make("span", "eyebrow", "Compare"));
  const h2 = make("h2", "", "Pick another car");
  h2.id = "picker-title";
  titles.appendChild(h2);
  head.appendChild(titles);
  const close = make("button", "compare-close", "×");
  close.type = "button";
  close.setAttribute("aria-label", "Close");
  close.addEventListener("click", () => dialog.close());
  head.appendChild(close);
  dialog.appendChild(head);

  const body = make("div", "compare-modal-body");
  const keep = compareSlots[1 - index];
  const base = keep || comparePageCar;

  // your quiz matches first (with their %), then every other car, most similar first
  const scores = {};
  lastQuizResults().forEach(r => { scores[String(r.id)] = r.score; });
  let cars = similarCars(keep, base).map(c => (scores[String(c.id)] ? Object.assign({}, c, { score: scores[String(c.id)] }) : c));
  if (compareFrom === "results") {
    cars.sort((a, b) => (b.score ? 1 : 0) - (a.score ? 1 : 0) || (b.score || 0) - (a.score || 0));
  }

  body.appendChild(make("p", "pick-hint", compareFrom === "results"
    ? "Your quiz matches come first, then every other car."
    : "The most similar cars come first."));
  const search = make("input", "input pick-search");
  search.type = "search";
  search.placeholder = "Search by brand or model...";
  search.setAttribute("aria-label", "Search cars");
  body.appendChild(search);

  const grid = buildPickGrid(cars, index, () => dialog.close());
  grid.classList.add("pick-grid-big");
  body.appendChild(grid);
  const none = make("p", "cmp-meta", "No car matches your search.");
  none.hidden = true;
  body.appendChild(none);

  search.addEventListener("input", () => {
    const words = search.value.trim().toLowerCase();
    let shown = 0;
    [...grid.children].forEach((tile, i) => {
      const car = cars[i];
      const hit = !words || (car.name + " " + car.brand + " " + car.model).toLowerCase().indexOf(words) !== -1;
      tile.hidden = !hit;
      if (hit) shown++;
    });
    none.hidden = shown > 0;
  });

  dialog.appendChild(body);
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => dialog.remove());
  document.body.appendChild(dialog);
  dialog.showModal();
  search.focus();
}


// ---------- A CAR AT THE TOP OF A COLUMN ----------
function buildCompareHead(car, index) {
  if (!car) return buildPicker(index);
  const cell = make("div", "cmp-cell cmp-car");

  // both cars can be changed
  const change = make("button", "cmp-change", "Change");
  change.type = "button";
  change.setAttribute("aria-label", "Change " + car.name);
  change.addEventListener("click", () => {
    compareSlots[index] = null;
    renderCompare();
  });
  cell.appendChild(change);

  // label the car whose page we are on
  if (comparePageCar && String(car.id) === String(comparePageCar.id)) {
    cell.appendChild(make("span", "cmp-this", "This car"));
  }

  const media = make("a", "cmp-photo");
  media.href = "car.html?id=" + encodeURIComponent(car.id);
  media.appendChild(carImage(car));
  cell.appendChild(media);

  cell.appendChild(make("h3", "", car.name));
  cell.appendChild(make("p", "cmp-meta", car.year + " · " + label("condition", car.condition) + " · " + label("body", car.body)));
  cell.appendChild(make("p", "cmp-price", formatPrice(car.price)));

  const buttons = make("div", "cmp-buttons");
  const details = make("a", "btn btn-sm", "View details");
  details.href = "car.html?id=" + encodeURIComponent(car.id);
  const showrooms = make("a", "btn btn-light btn-sm", "Showrooms");
  showrooms.href = "dealers.html?car=" + encodeURIComponent(car.id);
  buttons.appendChild(details);
  buttons.appendChild(showrooms);
  cell.appendChild(buttons);
  return cell;
}


// ---------- THE TABLE ----------
function renderCompare() {
  const table = document.getElementById("compare-table");
  const summaryBox = document.getElementById("compare-summary");
  const onlyDiff = document.getElementById("only-diff");
  table.innerHTML = "";
  const [a, b] = compareSlots;

  const head = make("div", "cmp-row cmp-head");
  head.appendChild(make("div", "cmp-label"));
  head.appendChild(buildCompareHead(a, 0));
  head.appendChild(buildCompareHead(b, 1));
  table.appendChild(head);

  // still picking a car: give the picker the room, show the specs once both are chosen
  if (!a || !b) {
    head.classList.add("picking", !a ? "picking-left" : "picking-right");
    summaryBox.hidden = true;
    return;
  }

  const wins = [0, 0];
  let measurable = 0;

  COMPARE_SPECS.forEach(spec => {
    const values = compareSlots.map(c => (c ? spec.get(c) : null));
    const shown = compareSlots.map((c, i) => {
      if (!c) return "";
      if (values[i] === null || values[i] === undefined || values[i] === "") return "-";
      return spec.show ? spec.show(values[i], c) : String(values[i]);
    });
    const same = a && b && shown[0] === shown[1];
    const win = winnerOf(spec, a, b);
    if (win !== null) {
      wins[win]++;
      measurable++;
    }

    const row = make("div", "cmp-row" + (same ? " same" : ""));
    if (onlyDiff.checked && same) row.hidden = true;
    row.appendChild(make("div", "cmp-label", spec.label));
    shown.forEach((text, i) => {
      const cell = make("div", "cmp-cell" + (win === i ? " win" : ""));
      cell.appendChild(make("span", "", text));
      if (win === i) cell.appendChild(make("span", "win-badge", "Better"));
      row.appendChild(cell);
    });
    table.appendChild(row);
  });

  if (a && b && measurable) {
    summaryBox.hidden = false;
    summaryBox.innerHTML = "";
    let text;
    if (wins[0] === wins[1]) {
      text = "It's a tie: each car is ahead on " + wins[0] + " of " + measurable + " specs we can measure.";
    } else {
      const leader = wins[0] > wins[1] ? a : b;
      text = leader.name + " is ahead on " + Math.max(...wins) + " of " + measurable + " specs we can measure.";
    }
    summaryBox.appendChild(make("strong", "", text));
    summaryBox.appendChild(make("span", "", "The best car still depends on what matters to you. Take the quiz for a personal match."));
  } else {
    summaryBox.hidden = true;
  }
}

// ---------- OPEN THE POP-UP ----------
// baseCar = the car of this page, from = "results" or "browse"
async function openCompareModal(baseCar, from) {
  compareFrom = from === "results" ? "results" : "browse";
  if (!compareDialog) compareDialog = buildCompareDialog();
  document.getElementById("only-diff").checked = false;
  comparePageCar = baseCar;
  compareSlots = [baseCar, null];

  await loadCatalog();
  renderCompare();
  compareDialog.showModal();
  document.body.classList.add("compare-open");
}

// the "Compare" button for the car page
function makeCompareButton(car, from) {
  const button = make("button", "btn btn-light compare-toggle");
  button.type = "button";
  button.innerHTML = COMPARE_SVG;   // fixed icon, no user text
  button.appendChild(document.createTextNode(" Compare"));
  button.addEventListener("click", () => openCompareModal(car, from));
  return button;
}
