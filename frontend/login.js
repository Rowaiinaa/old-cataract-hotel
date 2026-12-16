// Member 6 — Login page interactions
// Shared theme preference and mobile navigation (same behaviour as the other pages).
const themeToggle = document.getElementById("themeToggle");
const savedTheme = localStorage.getItem("theme");
if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
}
themeToggle.addEventListener("click", function () {
    document.body.classList.toggle("dark-mode");
    const dark = document.body.classList.contains("dark-mode");
    themeToggle.innerHTML = dark ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    localStorage.setItem("theme", dark ? "dark" : "light");
});

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
menuToggle.setAttribute("aria-expanded", "false");
menuToggle.addEventListener("click", function () {
    const open = navLinks.classList.toggle("active");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.innerHTML = open ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
});
document.querySelectorAll(".nav-links a").forEach(link => link.addEventListener("click", () => {
    navLinks.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
}));

// ---------- Login form ----------
const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("loginEmail");
const passwordInput = document.getElementById("loginPassword");
const passwordToggle = document.getElementById("passwordToggle");
const loginMessage = document.getElementById("loginMessage");
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Show / hide password
passwordToggle.addEventListener("click", function () {
    const show = passwordInput.type === "password";
    passwordInput.type = show ? "text" : "password";
    passwordToggle.setAttribute("aria-label", show ? "Hide password" : "Show password");
    passwordToggle.setAttribute("aria-pressed", String(show));
    passwordToggle.innerHTML = show ? '<i class="fa-regular fa-eye-slash"></i>' : '<i class="fa-regular fa-eye"></i>';
    passwordInput.focus();
});

function setMessage(text, type) {
    loginMessage.textContent = text;
    loginMessage.className = "form-message" + (type ? " " + type : "");
}
function showError(input, errorId, text) {
    input.classList.add("invalid");
    document.getElementById(errorId).textContent = text;
}
function clearErrors() {
    [emailInput, passwordInput].forEach(el => el.classList.remove("invalid"));
    document.getElementById("loginEmailError").textContent = "";
    document.getElementById("loginPasswordError").textContent = "";
    setMessage("", "");
}

// Clear an individual error as soon as the visitor edits that field
emailInput.addEventListener("input", function () {
    emailInput.classList.remove("invalid");
    document.getElementById("loginEmailError").textContent = "";
});
passwordInput.addEventListener("input", function () {
    passwordInput.classList.remove("invalid");
    document.getElementById("loginPasswordError").textContent = "";
});

// Forgot password (demonstration only)
document.getElementById("forgotLink").addEventListener("click", function (event) {
    event.preventDefault();
    clearErrors();
    if (!emailPattern.test(emailInput.value.trim())) {
        showError(emailInput, "loginEmailError", "Enter your email above first, then choose Forgot password.");
        emailInput.focus();
        return;
    }
    setMessage("Demo only: a reset link would be sent to " + emailInput.value.trim() + ".", "info");
});

loginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    clearErrors();
    let valid = true;
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email) {
        showError(emailInput, "loginEmailError", "Please enter your email address.");
        valid = false;
    } else if (!emailPattern.test(email)) {
        showError(emailInput, "loginEmailError", "Please enter a valid email address.");
        valid = false;
    }

    if (!password) {
        showError(passwordInput, "loginPasswordError", "Please enter your password.");
        valid = false;
    } else if (password.length < 6) {
        showError(passwordInput, "loginPasswordError", "Password must be at least 6 characters.");
        valid = false;
    }

    if (!valid) {
        setMessage("Please correct the highlighted fields.", "");
        (document.querySelector(".invalid") || emailInput).focus();
        return;
    }

    // Simulated sign-in: nothing is sent anywhere and no password is stored.
    const submitBtn = loginForm.querySelector(".login-submit");
    submitBtn.disabled = true;
    setMessage("Login successful (demo). Redirecting to the home page…", "success");
    setTimeout(function () {
        window.location.href = "index.html";
    }, 1500);
});
