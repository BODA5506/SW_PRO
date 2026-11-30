// ---------- GET THE ELEMENTS WE NEED ----------
var questions = document.querySelectorAll(".question");
var backBtn = document.getElementById("back-btn");
var nextBtn = document.getElementById("next-btn");
var progressText = document.getElementById("progress-text");
var progressFill = document.getElementById("progress-fill");
var budgetSlider = document.getElementById("budget");
var budgetValue = document.getElementById("budget-value");

// which question we are on (0 means the first one)
var current = 0;


// ---------- SHOW THE CURRENT QUESTION ----------
function showQuestion() {
  // hide all questions
  for (var i = 0; i < questions.length; i++) {
    questions[i].classList.remove("active");
  }

  // show only the current one
  questions[current].classList.add("active");

  // update the progress text and bar
  progressText.textContent = "Question " + (current + 1) + " of " + questions.length;
  progressFill.style.width = ((current + 1) / questions.length * 100) + "%";

  // hide the Back button on the first question
  if (current === 0) {
    backBtn.style.visibility = "hidden";
  } else {
    backBtn.style.visibility = "visible";
  }

  // the last question says "Show my results" instead of "Next"
  if (current === questions.length - 1) {
    nextBtn.textContent = "Show my results";
  } else {
    nextBtn.textContent = "Next";
  }

  checkAnswer();
}


// ---------- IS THE CURRENT QUESTION ANSWERED? ----------
function isAnswered() {
  var radios = questions[current].querySelectorAll("input[type=radio]");

  // the slider and dropdown questions have no radios, they always have a value
  if (radios.length === 0) {
    return true;
  }

  for (var i = 0; i < radios.length; i++) {
    if (radios[i].checked) {
      return true;
    }
  }
  return false;
}

// turn the Next button on or off
function checkAnswer() {
  nextBtn.disabled = !isAnswered();
}


// ---------- READ ALL THE ANSWERS ----------
function getChecked(name) {
  return document.querySelector("input[name=" + name + "]:checked").value;
}

function finishQuiz() {
  var answers = {
    budget_max: Number(budgetSlider.value),
    seats: Number(getChecked("seats")),
    usage: getChecked("usage"),
    fuel: getChecked("fuel"),
    transmission: getChecked("transmission"),
    priority: getChecked("priority"),
    condition: getChecked("condition"),
    city: document.getElementById("city").value
  };

  // for now we save the answers in the browser and open the results page
  // LATER: send them to the backend with fetch("/api/recommend", ...)
  localStorage.setItem("quizAnswers", JSON.stringify(answers));
  console.log(answers);
  window.location.href = "results.html";
}


// ---------- BUTTON CLICKS ----------
nextBtn.addEventListener("click", function () {
  if (current < questions.length - 1) {
    current = current + 1;
    showQuestion();
  } else {
    finishQuiz();
  }
});

backBtn.addEventListener("click", function () {
  if (current > 0) {
    current = current - 1;
    showQuestion();
  }
});

// when the slider moves, show the new number (with commas, like $30,000)
budgetSlider.addEventListener("input", function () {
  budgetValue.textContent = "$" + Number(budgetSlider.value).toLocaleString();
});

// when any radio is clicked, check if Next can turn on
var allRadios = document.querySelectorAll("input[type=radio]");
for (var i = 0; i < allRadios.length; i++) {
  allRadios[i].addEventListener("change", checkAnswer);
}


// ---------- START ----------
showQuestion();
