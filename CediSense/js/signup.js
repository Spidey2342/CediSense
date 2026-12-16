const form = document.querySelector("#register-form");
const errorBox = document.querySelector("#error");

form.addEventListener("submit", handleSubmit);

async function handleSubmit(e) {
  e.preventDefault();
  errorBox.textContent = "";

  const username = document.querySelector("#username").value.trim();
  const university = document.querySelector("#university").value.trim();
  const email = document.querySelector("#email").value;
  const password = document.querySelector("#password").value;
  const confirmed = document.querySelector("#confirmed_password").value;

  if (password !== confirmed) {
    errorBox.textContent = "Passwords do not match";
    return;
  }

  try {
    await register(username, email,university, password);
    await login(email, password);   
    window.location.href = "dashboard.html";
  } catch (err) {
    errorBox.textContent = err.message;
  }
}