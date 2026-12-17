// signup.js: runs the sign up form on signup.html

const signupForm = document.getElementById("register-form");
const messageBox = document.getElementById("msg");

signupForm.addEventListener("submit", handleSignUp);


// check the form, create the account, then go to the dashboard
function handleSignUp(event) {
  // stop the page from reloading
  event.preventDefault();
  messageBox.textContent = "";

  const name = document.getElementById("username").value.trim();
  const email = document.getElementById("email").value;
  const university = document.getElementById("university").value.trim();
  const level = document.getElementById("level").value;
  const password = document.getElementById("password").value;
  const confirmedPassword = document.getElementById("confirmed_password").value;

  if (password !== confirmedPassword) {
    messageBox.textContent = "Passwords do not match";
    return;
  }

  const error = signUp(name, email, university, password, level);
  if (error !== "") {
    messageBox.textContent = error;
    return;
  }

  logIn(email, password);
  window.location.href = "dashboard.html";
}
