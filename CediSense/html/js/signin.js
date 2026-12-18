// signin.js: runs the log in form on login.html

const loginForm = document.getElementById("login-form");
const errorBox = document.getElementById("error");
const toggleButton = document.getElementById("toggle-password");
const passwordInput = document.getElementById("password");

loginForm.addEventListener("submit", handleLogIn);
toggleButton.addEventListener("click", togglePassword);


// check the email and password, then go to the dashboard
function handleLogIn(event) {
  event.preventDefault();
  errorBox.textContent = "";

  const email = document.getElementById("email").value;
  const password = passwordInput.value;

  const error = logIn(email, password);
  if (error !== "") {
    errorBox.textContent = error;
    return;
  }

  window.location.href = "dashboard.html";
}


// the eye button shows or hides the password
function togglePassword() {
  if (passwordInput.type === "password") {
    passwordInput.type = "text";
    toggleButton.setAttribute("aria-pressed", "true");
    toggleButton.setAttribute("aria-label", "Hide password");
  } else {
    passwordInput.type = "password";
    toggleButton.setAttribute("aria-pressed", "false");
    toggleButton.setAttribute("aria-label", "Show password");
  }
}
