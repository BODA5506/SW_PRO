// =========================================================
// auth.js - Log in (login.html) and Register (register.html)
//
// Backend:
//   POST /api/auth/login     { email, password }                         -> { token, user }
//   POST /api/auth/register  { name, first_name, last_name, email, password, role } -> { token, user }
//   role = "customer" or "showroom_owner"  (admins are made in the database)
// If the backend is not running we use "demo mode": the user is
// saved in this browser only (no password is stored).
// =========================================================

const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");


// ---------- THE CAR PICTURE ON THE LEFT ----------
const authCar = document.getElementById("auth-car");
if (authCar) {
  authCar.src = carSvgUrl({ body: "suv", color: "#d9d2e6" }, false);
}


// ---------- SMALL HELPERS ----------
function setMessage(box, text, type) {
  box.textContent = text;
  box.className = "form-message " + (type || "");
}

function isEmailValid(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// save the login in the browser
function saveSession(token, user) {
  localStorage.setItem("token", token);
  setJSON("user", {
    id: user.id || null,
    name: user.name || ((user.first_name || "") + " " + (user.last_name || "")).trim() || user.email,
    email: user.email,
    role: normalizeRole(user.role)
  });
}

// where to go after logging in
function goNext(user) {
  const next = new URLSearchParams(window.location.search).get("next");
  // only allow our own pages (stops links that send people to other sites)
  if (next && /^[a-z-]+\.html(#[a-z-]*)?$/.test(next)) {
    window.location.href = next;
  } else if (isOwner(user)) {
    window.location.href = "dashboard.html#listings";
  } else if (localStorage.getItem("quizAnswers")) {
    window.location.href = "dashboard.html";
  } else {
    window.location.href = "quiz.html";
  }
}

// demo accounts (only name, email and role, never the password)
function findDemoUser(email) {
  return getJSON("demoUsers", []).find(u => u.email === email) || null;
}

function addDemoUser(user) {
  const users = getJSON("demoUsers", []).filter(u => u.email !== user.email);
  users.push(user);
  setJSON("demoUsers", users);
}

function setBusy(button, busy, text) {
  button.disabled = busy;
  button.textContent = text;
}


// ---------- "SHOW" PASSWORD BUTTONS ----------
document.querySelectorAll(".show-password").forEach(button => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.target);
    const hidden = input.type === "password";
    input.type = hidden ? "text" : "password";
    button.textContent = hidden ? "Hide" : "Show";
  });
});

// Google / Facebook are not connected yet
document.querySelectorAll(".social-btn").forEach(button => {
  button.addEventListener("click", () => {
    showToast("Social sign-in is not connected yet. Use your email for now.");
  });
});


// came from another page (e.g. the results pop-up)? keep "next" on the
// "Create an account" / "Log in" links, so the person still goes back there
const nextPage = new URLSearchParams(window.location.search).get("next");
if (nextPage && /^[a-z-]+\.html(#[a-z-]*)?$/.test(nextPage)) {
  document.querySelectorAll(".form-intro a").forEach(link => {
    link.href = link.getAttribute("href") + "?next=" + encodeURIComponent(nextPage);
  });
}

// already logged in? say so at the top of the form
const currentUser = getUser();
const firstMessage = document.querySelector(".form-message");
if (currentUser) {
  setMessage(firstMessage, "You are already logged in as " + currentUser.name + ". You can log in with another account below.", "info");
} else if (nextPage === "results.html") {
  setMessage(firstMessage, "Your car matches are ready. They will open as soon as you're in.", "info");
}


// =========================================================
// LOG IN
// =========================================================
if (loginForm) {
  const message = document.getElementById("login-message");
  const submit = document.getElementById("login-submit");

  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("login-email").value.trim().toLowerCase();
    const password = document.getElementById("login-password").value;

    if (!isEmailValid(email)) {
      setMessage(message, "Enter a valid email address.", "error");
      return;
    }
    if (password === "") {
      setMessage(message, "Enter your password.", "error");
      return;
    }

    setBusy(submit, true, "Logging in...");

    try {
      const data = await apiRequest(ENDPOINTS.login, {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      saveSession(data.token, data.user || { email });
      setMessage(message, "Login successful!", "success");
      goNext(getUser());

    } catch (error) {
      if (error.offline) {
        // DEMO MODE: backend not running
        const known = findDemoUser(email);
        const user = known || { name: email.split("@")[0], email: email, role: "customer" };
        saveSession("demo-token", user);
        setMessage(message, "Demo mode (server offline): logged in on this browser only.", "info");
        setTimeout(() => goNext(getUser()), 900);
      } else {
        setMessage(message, error.message || "Wrong email or password.", "error");
        setBusy(submit, false, "Log in");
      }
    }
  });
}


// =========================================================
// REGISTER
// =========================================================
if (signupForm) {
  const message = document.getElementById("signup-message");
  const submit = document.getElementById("signup-submit");
  const passwordInput = document.getElementById("signup-password");
  const bar = document.getElementById("strength-bar");
  const strengthText = document.getElementById("strength-text");

  // password strength: length, number, capital letter, symbol
  passwordInput.addEventListener("input", () => {
    const value = passwordInput.value;
    let score = 0;
    if (value.length >= 8) score++;
    if (/\d/.test(value)) score++;
    if (/[A-Z]/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;

    const levels = [
      { width: "10%", color: "var(--red)", text: "Too short" },
      { width: "30%", color: "var(--red)", text: "Weak" },
      { width: "55%", color: "var(--amber)", text: "OK" },
      { width: "80%", color: "var(--green)", text: "Good" },
      { width: "100%", color: "var(--green)", text: "Strong" }
    ];
    const level = value ? levels[score] : { width: "0", color: "var(--red)", text: "Use 8+ characters with a number." };
    bar.style.width = level.width;
    bar.style.backgroundColor = level.color;
    strengthText.textContent = level.text;
  });

  signupForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const first = document.getElementById("signup-first").value.trim();
    const last = document.getElementById("signup-last").value.trim();
    const name = (first + " " + last).trim();
    const email = document.getElementById("signup-email").value.trim().toLowerCase();
    const password = passwordInput.value;
    const confirm = document.getElementById("signup-confirm").value;
    const role = document.querySelector("input[name=role]:checked").value;

    if (first.length < 2) {
      setMessage(message, "Enter your first name.", "error");
      return;
    }
    if (last.length < 2) {
      setMessage(message, "Enter your last name.", "error");
      return;
    }
    if (!isEmailValid(email)) {
      setMessage(message, "Enter a valid email address.", "error");
      return;
    }
    if (password.length < 8) {
      setMessage(message, "The password needs at least 8 characters.", "error");
      return;
    }
    if (password !== confirm) {
      setMessage(message, "The two passwords do not match.", "error");
      return;
    }
    if (!document.getElementById("signup-terms").checked) {
      setMessage(message, "Please accept the terms to continue.", "error");
      return;
    }

    setBusy(submit, true, "Creating account...");

    try {
      const data = await apiRequest(ENDPOINTS.register, {
        method: "POST",
        body: JSON.stringify({ name, first_name: first, last_name: last, email, password, role })
      });
      saveSession(data.token, Object.assign({ name, email, role }, data.user));
      setMessage(message, "Account created!", "success");
      goNext(getUser());

    } catch (error) {
      if (error.offline) {
        // DEMO MODE: backend not running
        const user = { name, email, role };
        addDemoUser(user);
        saveSession("demo-token", user);
        setMessage(message, "Demo mode (server offline): account saved on this browser only.", "info");
        setTimeout(() => goNext(getUser()), 900);
      } else {
        setMessage(message, error.message || "Could not create the account.", "error");
        setBusy(submit, false, "Sign up");
      }
    }
  });
}
