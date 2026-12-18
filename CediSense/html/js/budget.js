// budget.js: add income and expenses, and show them in the table

const incomeForm = document.getElementById("income-form");
const expenseForm = document.getElementById("expense-form");
const needButton = document.getElementById("need-button");
const wantButton = document.getElementById("want-button");
const searchBox = document.getElementById("search-entries");

// which filter tab is picked: "all", "income" or "expense"
let currentFilter = "all";
// "need" or "want" for the next expense
let expenseKind = "need";

setTodayAsDefault();
showEntries();
showEntryCount();

incomeForm.addEventListener("submit", addIncome);
expenseForm.addEventListener("submit", addExpense);
needButton.addEventListener("click", function () { pickKind("need"); });
wantButton.addEventListener("click", function () { pickKind("want"); });
searchBox.addEventListener("input", showEntries);
document.getElementById("filter-all").addEventListener("click", function () { pickFilter("all"); });
document.getElementById("filter-income").addEventListener("click", function () { pickFilter("income"); });
document.getElementById("filter-expense").addEventListener("click", function () { pickFilter("expense"); });


// both date boxes start on today
function setTodayAsDefault() {
  document.getElementById("income-date").value = getTodayText();
  document.getElementById("expense-date").value = getTodayText();
}


// returns the amount, or shows the red error and returns 0
function readAmount(inputId, boxId, errorId) {
  const amount = Number(document.getElementById(inputId).value);
  const box = document.getElementById(boxId);
  const error = document.getElementById(errorId);

  if (amount <= 0) {
    box.classList.add("error-input");
    error.classList.remove("hidden");
    return 0;
  }
  box.classList.remove("error-input");
  error.classList.add("hidden");
  return amount;
}


// save a new income entry
function addIncome(event) {
  event.preventDefault();
  const amount = readAmount("income-amount", "income-amount-box", "income-error");
  if (amount === 0) {
    return;
  }

  const entry = {
    id: Date.now(),
    type: "income",
    category: document.getElementById("income-source").value,
    amount: amount,
    date: document.getElementById("income-date").value,
    note: document.getElementById("income-note").value.trim()
  };
  saveEntry(entry);
  incomeForm.reset();
  setTodayAsDefault();
}


// save a new expense entry
function addExpense(event) {
  event.preventDefault();
  const amount = readAmount("expense-amount", "expense-amount-box", "expense-error");
  if (amount === 0) {
    return;
  }

  const entry = {
    id: Date.now(),
    type: "expense",
    category: document.getElementById("expense-category").value,
    amount: amount,
    kind: expenseKind,
    date: document.getElementById("expense-date").value,
    note: document.getElementById("expense-note").value.trim()
  };
  saveEntry(entry);
  showWeeklyWarning(entry);
  expenseForm.reset();
  pickKind("need");
  setTodayAsDefault();
}


// add the entry to localStorage and redraw the table
function saveEntry(entry) {
  const data = loadData();
  data.entries.push(entry);
  saveData(data);
  showEntries();
  showEntryCount();
}


// after an expense, say how much is left to spend this week
function showWeeklyWarning(entry) {
  const monthEntries = getThisMonthEntries(loadData().entries);
  let text = "Noted. " + formatMoney(entry.amount) + " on " + entry.category + ". ";

  if (getTotalIncome(monthEntries) === 0) {
    text = text + "Add your income so I can tell you what is safe to spend.";
  } else {
    text = text + "You have " + formatMoney(getSafeToSpend(monthEntries)) + " left to spend safely this week.";
  }

  document.getElementById("weekly-warning-text").textContent = text;
  document.getElementById("weekly-warning").classList.remove("hidden");
}


// switch the Need / Want buttons
function pickKind(kind) {
  expenseKind = kind;
  if (kind === "need") {
    needButton.classList.add("selected");
    wantButton.classList.remove("selected");
  } else {
    wantButton.classList.add("selected");
    needButton.classList.remove("selected");
  }
}


// switch the All / Income / Expenses tabs
function pickFilter(filter) {
  currentFilter = filter;
  document.getElementById("filter-all").classList.remove("active");
  document.getElementById("filter-income").classList.remove("active");
  document.getElementById("filter-expense").classList.remove("active");
  document.getElementById("filter-" + filter).classList.add("active");
  showEntries();
}


// "You've logged 5 entries this month."
function showEntryCount() {
  const count = getThisMonthEntries(loadData().entries).length;
  let text = count + " entries";
  if (count === 1) {
    text = "1 entry";
  }
  document.getElementById("entry-count").textContent = text;
}


// true if the entry should show with the current filter and search
function matchesFilter(entry) {
  if (currentFilter !== "all" && entry.type !== currentFilter) {
    return false;
  }

  const search = searchBox.value.trim().toLowerCase();
  const words = (entry.category + " " + entry.note).toLowerCase();
  return words.includes(search);
}


// fill the table, newest entry first
function showEntries() {
  const data = loadData();
  const totalIncome = getTotalIncome(getThisMonthEntries(data.entries));
  const tableBody = document.getElementById("entries-body");
  let html = "";

  for (let i = data.entries.length - 1; i >= 0; i--) {
    if (matchesFilter(data.entries[i])) {
      html = html + makeTableRow(data.entries[i], totalIncome);
    }
  }

  if (html === "") {
    html = `<tr><td colspan="7" class="empty-row">No entries to show yet.</td></tr>`;
  }
  tableBody.innerHTML = html;

  // the delete buttons are new each time, so connect them again
  const deleteButtons = document.querySelectorAll(".delete-button");
  deleteButtons.forEach(function (button) {
    button.addEventListener("click", deleteEntry);
  });
}


// html for one table row
function makeTableRow(entry, totalIncome) {
  let description = entry.note;
  if (description === "") {
    description = entry.category;
  }

  let typeBadge = `<span class="income-badge">INCOME</span>`;
  let amount = `<td class="income-amount">+${formatMoney(entry.amount)}</td>`;
  let category = "-";
  let percent = 100;

  if (entry.type === "expense") {
    typeBadge = `<span class="type-badge">NEED</span>`;
    if (entry.kind === "want") {
      typeBadge = `<span class="type-badge want-badge">WANT</span>`;
    }
    amount = `<td><strong>-${formatMoney(entry.amount)}</strong></td>`;
    category = entry.category;
    percent = Math.min(getPercentOfIncome(entry.amount, totalIncome), 100);
  }

  // money put into a goal on the Goals page
  if (entry.type === "saving") {
    typeBadge = `<span class="type-badge saving-badge">SAVED</span>`;
    amount = `<td class="saving-amount">${formatMoney(entry.amount)}</td>`;
    category = entry.category;
    percent = Math.min(getPercentOfIncome(entry.amount, totalIncome), 100);
  }

  return `
    <tr>
      <td>${formatDate(entry.date)}</td>
      <td><strong>${description}</strong></td>
      <td>${category}</td>
      <td>${typeBadge}</td>
      ${amount}
      <td><div class="progress"><span style="width: ${percent}%"></span></div></td>
      <td><button type="button" class="delete-button" data-id="${entry.id}">Delete</button></td>
    </tr>`;
}


// remove one entry after asking
function deleteEntry(event) {
  if (!confirm("Delete this entry?")) {
    return;
  }

  const id = Number(event.target.dataset.id);
  const data = loadData();
  const keptEntries = [];
  data.entries.forEach(function (entry) {
    if (entry.id !== id) {
      keptEntries.push(entry);
    } else if (entry.type === "saving") {
      takeFromGoal(data, entry);
    }
  });

  data.entries = keptEntries;
  saveData(data);
  showEntries();
  showEntryCount();
}


// a deleted saving goes back out of its goal too
function takeFromGoal(data, entry) {
  data.goals.forEach(function (goal) {
    if (goal.id === entry.goalId) {
      goal.saved = Math.max(goal.saved - entry.amount, 0);
    }
  });
}
