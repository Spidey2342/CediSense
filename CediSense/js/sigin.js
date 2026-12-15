const form = document.querySelector("#login-form");
const errorBox = document.querySelector("#error");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorBox.textContent = "";

  const email = document.querySelector("#email").value;
  const password = document.querySelector("#password").value;

  try {
    await login(email, password);
    window.location.href = "dashboard.html";
  } catch (err) {
    errorBox.textContent = err.message;
  }
});