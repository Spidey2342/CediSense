// index.js: the "Try the advisor" form on the landing page

// the numbers typed in the form are kept here so they are not lost
const TRY_KEY = "cedisense-try";

const tryForm = document.getElementById("try-form");
const incomeInput = document.getElementById("try-income");
const expensesInput = document.getElementById("try-expenses");
const categoryInput = document.getElementById("try-category");

fillSavedNumbers();
tryForm.addEventListener("submit", handleTry);


// put back the numbers the visitor typed last time
function fillSavedNumbers() {
  const savedText = localStorage.getItem(TRY_KEY);
  if (savedText === null) {
    return;
  }

  const saved = JSON.parse(savedText);
  incomeInput.value = saved.income;
  expensesInput.value = saved.expenses;
  categoryInput.value = saved.category;
}


// runs when "Advise me" is pressed
function handleTry(event) {
  // stop the page from reloading, which would reset the form
  event.preventDefault();

  const numbers = {
    income: Number(incomeInput.value),
    expenses: Number(expensesInput.value),
    category: categoryInput.value
  };

  if (numbers.income <= 0 || numbers.expenses < 0) {
    alert("Enter an income above ₵0 and expenses of ₵0 or more.");
    return;
  }

  localStorage.setItem(TRY_KEY, JSON.stringify(numbers));

  // visitors need an account first, their numbers stay saved
  if (localStorage.getItem(SESSION_KEY) === null) {
    window.location.href = "signup.html";
    return;
  }

  showTryResult(numbers);
}


// fill the result card with advice for these numbers
function showTryResult(numbers) {
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const today = new Date();
  const moneyLeft = numbers.income - numbers.expenses;
  // the 50/30/20 rule saves 20% of income
  const saveAmount = numbers.income * 0.2;

  let verdict = `"You'll finish the month with <span class="text-good">₵${moneyLeft.toFixed(2)}</span> to spare."`;
  if (moneyLeft < 0) {
    verdict = `"You'll run short by <span class="text-bad">₵${(-moneyLeft).toFixed(2)}</span> this month."`;
  }

  document.getElementById("try-result").innerHTML = `
    <p class="result-label">Result for ${monthNames[today.getMonth()]} ${today.getFullYear()}</p>
    <p class="result-verdict">${verdict}</p>
    <ul class="result-list">
      <li>Save ₵${saveAmount.toFixed(2)} this month, that is 20% of your income.</li>
      <li>${numbers.category} is your biggest expense. Cut it first if money gets tight.</li>
    </ul>
    <a href="budget.html" class="result-link">Add your real numbers</a>`;
}
