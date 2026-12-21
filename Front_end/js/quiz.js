// =========================================================
// quiz.js - the questionnaire (questions come from the database)
//
// 1. GET /api/questions  -> all questions + options from the database
//    (if the backend is not running we use mock-questions.js)
// 2. Everyone answers the same questions, one at a time.
// 3. When the person finishes, the answers are saved and results.html
//    sends them to the backend (POST /api/answers, then
//    POST /api/recommendations), which ranks the cars.
// =========================================================

const container = document.getElementById("questions-container");
const backBtn = document.getElementById("back-btn");
const nextBtn = document.getElementById("next-btn");
const progressText = document.getElementById("progress-text");
const progressFill = document.getElementById("progress-fill");
const sourceBox = document.getElementById("source");
const quizMessage = document.getElementById("quiz-message");
const stepDots = document.getElementById("step-dots");

let questions = [];   // every question, sorted by "order"
let path = [];        // the questions, in order
let current = 0;      // position in "path"
let furthest = 0;     // furthest position reached (for the step dots)
const boxes = {};     // question id -> its HTML box


// ---------- PICTURE ON THE RIGHT ----------
document.getElementById("quiz-car").src = carSvgUrl({ body: "sedan", color: "#4b2a86" }, false);


// =========================================================
// 1. CLEAN UP THE QUESTIONS FROM THE BACKEND
// (the backend may use slightly different names, we accept a few)
// =========================================================
function normalizeQuestion(raw, index) {
  const options = (raw.question_options || raw.options || []).map(option => ({
    id: Number(option.id),
    text: option.text || option.label || option.option_text || "",
    value: (option.value !== undefined && option.value !== null) ? option.value : option.text,
    extra: option.extra || null,
    exclusive: !!option.exclusive || /^no preference$/i.test(option.text || "")
  }));

  let type = raw.type || raw.question_type || "single";
  type = String(type).toLowerCase();
  if (["checkbox", "multi", "multiple_choice"].indexOf(type) !== -1) type = "multiple";
  if (["radio", "single_choice"].indexOf(type) !== -1) type = "single";
  if (["slider"].indexOf(type) !== -1) type = "range";
  if (["dropdown"].indexOf(type) !== -1) type = "select";

  return {
    id: Number(raw.id !== undefined ? raw.id : index + 1),
    order: Number(raw.order !== undefined ? raw.order : (raw.position !== undefined ? raw.position : index)),
    text: raw.text || raw.question_text || raw.title || "Question " + (index + 1),
    hint: raw.hint || raw.description || "",
    key: raw.key || raw.category || null,
    type: type,
    maxSelections: Number(raw.max_selections || raw.maxSelections) || null,
    min: Number(raw.min) || 0,
    max: Number(raw.max) || 100,
    step: Number(raw.step) || 1,
    default: raw.default !== undefined ? Number(raw.default) : null,
    options: options
  };
}


// =========================================================
// 2. THE QUESTIONS
// Everyone gets the same questions, in the order of "order".
// =========================================================
function chosenOptionIds(q) {
  if (q.type === "range") return [];
  if (q.type === "select") {
    const select = boxes[q.id].querySelector("select");
    return select ? [Number(select.value)] : [];
  }
  return [...boxes[q.id].querySelectorAll("input:checked")].map(input => Number(input.value));
}

function computePath() {
  return questions.slice();
}


// =========================================================
// 3. BUILD THE HTML FOR ONE QUESTION
// =========================================================
function buildQuestion(q) {
  const box = make("div", "question");
  box.dataset.id = q.id;

  box.appendChild(make("h2", "", q.text));
  let hint = q.hint;
  if (!hint && q.type === "multiple") {
    hint = q.maxSelections ? "Pick up to " + q.maxSelections + "." : "You can pick more than one.";
  }
  box.appendChild(make("p", "question-hint", hint));

  if (q.type === "range") {
    const start = q.default !== null ? q.default : Math.round((q.min + q.max) / 2);
    const isMoney = q.key === "budget_max" || /budget|price/i.test(q.text);
    const show = value => (isMoney ? formatPrice(value) : Number(value).toLocaleString("en-US"));

    const valueText = make("p", "range-value", show(start));
    const slider = make("input");
    slider.type = "range";
    slider.min = q.min;
    slider.max = q.max;
    slider.step = q.step;
    slider.value = start;
    slider.name = "question-" + q.id;
    slider.setAttribute("aria-label", q.text);
    slider.addEventListener("input", () => { valueText.textContent = show(slider.value); });

    const ends = make("div", "range-ends");
    ends.appendChild(make("span", "", show(q.min)));
    ends.appendChild(make("span", "", show(q.max)));
    box.appendChild(valueText);
    box.appendChild(slider);
    box.appendChild(ends);

  } else if (q.type === "select") {
    const select = make("select");
    select.name = "question-" + q.id;
    select.setAttribute("aria-label", q.text);
    q.options.forEach(option => {
      const item = make("option", "", option.text);
      item.value = option.id;
      select.appendChild(item);
    });
    select.addEventListener("change", onAnswerChange);
    box.appendChild(select);

  } else {
    const list = make("div", "options");
    q.options.forEach(option => {
      const labelBox = make("label", "option" + (q.type === "multiple" ? " multi" : ""));
      const input = make("input");
      input.type = q.type === "multiple" ? "checkbox" : "radio";
      input.name = "question-" + q.id;
      input.value = option.id;
      input.dataset.exclusive = option.exclusive ? "1" : "";

      input.addEventListener("change", () => {
        if (q.type === "multiple") limitChoices(q, input);
        onAnswerChange();
      });

      // one click on a single-choice answer moves on by itself
      if (q.type === "single") {
        input.addEventListener("click", () => {
          setTimeout(() => {
            if (path[current] === q && current < path.length - 1) goTo(current + 1);
          }, 250);
        });
      }

      labelBox.appendChild(input);
      labelBox.appendChild(make("span", "", option.text));
      list.appendChild(labelBox);
    });
    box.appendChild(list);
  }

  return box;
}

// "No preference" clears the others, and max_selections is respected
function limitChoices(q, input) {
  const inputs = [...boxes[q.id].querySelectorAll("input")];
  if (input.checked && input.dataset.exclusive) {
    inputs.forEach(other => { if (other !== input) other.checked = false; });
  } else if (input.checked) {
    inputs.forEach(other => { if (other.dataset.exclusive) other.checked = false; });
  }

  const checked = inputs.filter(i => i.checked);
  if (q.maxSelections && checked.length > q.maxSelections) {
    input.checked = false;
    setMessageText("You can pick up to " + q.maxSelections + " answers here.", "error");
  } else {
    setMessageText("", "");
  }
}


// =========================================================
// 4. MOVING BETWEEN QUESTIONS
// =========================================================
function onAnswerChange() {
  updateScreen();
}

function goTo(index) {
  current = Math.max(0, Math.min(index, path.length - 1));
  furthest = Math.max(furthest, current);
  setMessageText("", "");
  updateScreen();

  const first = boxes[path[current].id].querySelector("input, select");
  if (first) first.focus({ preventScroll: true });
}

function updateScreen() {
  const shown = path[current];
  questions.forEach(q => boxes[q.id].classList.toggle("active", q === shown));

  progressText.textContent = "Question " + (current + 1) + " of " + path.length;
  progressFill.style.width = ((current + 1) / path.length * 100) + "%";

  backBtn.style.visibility = current === 0 ? "hidden" : "visible";
  nextBtn.textContent = current === path.length - 1 ? "Show my results" : "Next";
  nextBtn.disabled = !isAnswered(shown);

  // step dots (their number changes with the answers too)
  stepDots.innerHTML = "";
  path.forEach((q, i) => {
    const dot = make("button", i === current ? "current" : (i <= furthest ? "done" : ""));
    dot.type = "button";
    dot.disabled = i > furthest;
    dot.setAttribute("aria-label", "Question " + (i + 1));
    dot.addEventListener("click", () => goTo(i));
    const li = make("li");
    li.appendChild(dot);
    stepDots.appendChild(li);
  });
}

function isAnswered(q) {
  if (q.type === "range" || q.type === "select") return true;
  return boxes[q.id].querySelector("input:checked") !== null;
}

function setMessageText(text, type) {
  quizMessage.textContent = text;
  quizMessage.className = "form-message " + type;
}


// =========================================================
// 5. READ THE ANSWERS
// raw     = what the backend saves  [ { question_id, option_ids, value } ]
// profile = simple summary used by the offline scoring (mockRecommend)
// =========================================================
function addToProfile(profile, key, value) {
  if (Array.isArray(value)) {
    const old = profile[key] === undefined ? [] : (Array.isArray(profile[key]) ? profile[key] : [profile[key]]);
    profile[key] = old.concat(value).filter((v, i, list) => list.indexOf(v) === i);
  } else {
    profile[key] = value;
  }
}

function collectAnswers() {
  const raw = [];
  const profile = {
    budget_max: BUDGET_ANY, seats: 1, usage: "any", body: [], fuel: "any",
    transmission: "any", priorities: [], condition: "any", city: "all"
  };
  const extras = [];

  path.forEach(q => {
    let value = null;
    const optionIds = chosenOptionIds(q);
    if (q.type === "range") {
      value = Number(boxes[q.id].querySelector("input").value);
    }
    raw.push({ question_id: q.id, option_ids: optionIds, value: value });

    if (!q.key) return;
    if (q.type === "range") {
      profile[q.key] = value;
      return;
    }
    const options = optionIds.map(id => q.options.find(o => o.id === id)).filter(Boolean);
    const values = options.map(o => o.value);
    if (values.length) {
      if (q.type === "multiple") {
        addToProfile(profile, q.key, values);
      } else {
        profile[q.key] = values[0];
      }
    }
    options.forEach(o => { if (o.extra) extras.push(o.extra); });
  });

  // follow-up answers add extra details (e.g. "desert" adds SUV and pickup)
  extras.forEach(extra => {
    Object.keys(extra).forEach(key => addToProfile(profile, key, extra[key]));
  });

  profile.seats = Number(profile.seats) || 1;
  profile.budget_max = Number(profile.budget_max) || BUDGET_ANY;
  return { raw, profile };
}

// put back the answers from last time (so "Edit answers" works)
function restoreAnswers() {
  const saved = getJSON("quizRaw", null);
  if (!saved) return;

  saved.forEach(answer => {
    const box = boxes[answer.question_id];
    if (!box) return;
    const slider = box.querySelector("input[type=range]");
    const select = box.querySelector("select");
    if (slider && answer.value !== null) {
      slider.value = answer.value;
      slider.dispatchEvent(new Event("input"));
    } else if (select && answer.option_ids.length) {
      select.value = answer.option_ids[0];
    } else {
      box.querySelectorAll("input").forEach(input => {
        input.checked = answer.option_ids.indexOf(Number(input.value)) !== -1;
      });
    }
  });
}


// =========================================================
// 6. FINISH
// =========================================================
function finishQuiz() {
  const { raw, profile } = collectAnswers();

  localStorage.setItem("quizRaw", JSON.stringify(raw));
  localStorage.setItem("quizAnswers", JSON.stringify(profile));
  // results.html sends these to the database (POST /api/answers)
  localStorage.removeItem("quizSubmission");

  window.location.href = "results.html";
}

nextBtn.addEventListener("click", () => {
  if (!isAnswered(path[current])) {
    setMessageText("Please choose an answer first.", "error");
    return;
  }
  if (current < path.length - 1) {
    goTo(current + 1);
  } else {
    finishQuiz();
  }
});

backBtn.addEventListener("click", () => goTo(current - 1));

document.addEventListener("keydown", event => {
  if (event.key === "Enter" && !nextBtn.disabled && event.target.tagName !== "BUTTON") {
    nextBtn.click();
  }
});


// =========================================================
// START: load the questions
// =========================================================
async function loadQuestions() {
  let list;
  try {
    const data = await apiRequest(ENDPOINTS.questions);
    list = Array.isArray(data) ? data : (data.questions || data.data);
    if (!list || list.length === 0) throw new Error("No questions in the database yet");
    sourceBox.textContent = "Questions from the database";
    sourceBox.className = "source live";
  } catch (error) {
    console.warn("Using sample questions:", error.message);
    list = mockQuestions.questions;
    sourceBox.textContent = "Sample questions (server offline)";
    sourceBox.className = "source sample";
  }

  questions = list.map(normalizeQuestion).sort((a, b) => a.order - b.order || a.id - b.id);

  container.innerHTML = "";
  questions.forEach(q => {
    boxes[q.id] = buildQuestion(q);
    container.appendChild(boxes[q.id]);
  });

  restoreAnswers();
  path = computePath();
  goTo(0);
}

loadQuestions();
