// ---------- GET THE ELEMENTS WE NEED ----------
var tabLogin = document.getElementById("tab-login");
var tabSignup = document.getElementById("tab-signup");
var loginForm = document.getElementById("login-form");
var signupForm = document.getElementById("signup-form");
var loginMessage = document.getElementById("login-message");
var signupMessage = document.getElementById("signup-message");


// ---------- SHOW OR CLEAR A MESSAGE ----------
// type is "error", "success", or "" (empty = clear)
function setMessage(box, text, type) {
  box.textContent = text;
  box.className = "form-message " + type;
}


// ---------- SWITCH BETWEEN THE TWO FORMS ----------
function showForm(which) {
  var isLogin = (which === "login");

  loginForm.hidden = !isLogin;
  signupForm.hidden = isLogin;

  tabLogin.classList.toggle("active", isLogin);
  tabSignup.classList.toggle("active", !isLogin);

  setMessage(loginMessage, "", "");
  setMessage(signupMessage, "", "");
}

tabLogin.addEventListener("click", function () {
  showForm("login");
});

tabSignup.addEventListener("click", function () {
  showForm("signup");
});


// ---------- CHECK AN EMAIL ----------
// text + "@" + text + "." + text, with no spaces
function isEmailValid(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}


// ---------- LOG IN ----------
loginForm.addEventListener("submit", function (event) {
  // stop the browser from reloading the page
  event.preventDefault();

  var email = document.getElementById("login-email").value.trim();
  var password = document.getElementById("login-password").value;

  if (!isEmailValid(email)) {
    setMessage(loginMessage, "Enter a valid email address.", "error");
    return;
  }
  if (password === "") {
    setMessage(loginMessage, "Enter your password.", "error");
    return;
  }

  // LATER: send to the backend with
  // fetch("/api/login", { method: "POST", headers: {...}, body: JSON.stringify({ email, password }) })
  setMessage(loginMessage, "Demo mode: the login service is not connected yet.", "success");
});


// ---------- SIGN UP ----------
signupForm.addEventListener("submit", function (event) {
  event.preventDefault();

  var name = document.getElementById("signup-name").value.trim();
  var email = document.getElementById("signup-email").value.trim();
  var password = document.getElementById("signup-password").value;
  var confirm = document.getElementById("signup-confirm").value;
  var role = document.querySelector("input[name=role]:checked").value;

  if (name.length < 2) {
    setMessage(signupMessage, "Enter your full name.", "error");
    return;
  }
  if (!isEmailValid(email)) {
    setMessage(signupMessage, "Enter a valid email address.", "error");
    return;
  }
  if (password.length < 8) {
    setMessage(signupMessage, "The password needs at least 8 characters.", "error");
    return;
  }
  if (password !== confirm) {
    setMessage(signupMessage, "The two passwords do not match.", "error");
    return;
  }

  // LATER: send { name, email, password, role } to fetch("/api/signup", ...)
  var roleWord = (role === "seller") ? "seller" : "buyer";
  setMessage(signupMessage, "Demo mode: a " + roleWord + " account would be created here.", "success");
});


// ---------- START ----------
// links like login.html#signup open the sign-up tab
if (window.location.hash === "#signup") {
  showForm("signup");
}