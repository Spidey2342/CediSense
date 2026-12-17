// signin.js: runs the log in form on login.html

const loginForm = document.getElementById("login-form");
const errorBox = document.getElementById("error");

loginForm.addEventListener("submit", handleLogIn);


// check the email and password, then go to the dashboard
function handleLogIn(event) {
  event.preventDefault();
  errorBox.textContent = "";

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const error = logIn(email, password);
  if (error !== "") {
    errorBox.textContent = error;
    return;
  }

  window.location.href = "dashboard.html";
}
