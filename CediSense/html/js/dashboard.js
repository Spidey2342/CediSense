// dashboard.js: fills the Advisor page with the logged in student's numbers

const dashboardData = loadData();
const monthEntries = getThisMonthEntries(dashboardData.entries);
const monthIncome = getTotalIncome(monthEntries);

showGreeting();
showStats();
showCategories();
showRecentEntries();
showGoal();

// advice, score and the 50/30/20 split need income first
if (monthIncome > 0) {
  showAdvice();
  showHealthScore();
  showSplit();
}


// "Hi Yaw" and "December 2026 check-in"
function showGreeting() {
  const monthNames = ["January", "February", "March", "April", "May", "June", "July",
    "August", "September", "October", "November", "December"];
  const today = new Date();

  document.getElementById("month-label").textContent =
    monthNames[today.getMonth()] + " " + today.getFullYear() + " check-in";

  const firstName = dashboardData.user.name.split(" ")[0];
  if (firstName !== "") {
    document.getElementById("greeting").textContent = "Hi " + firstName;
  }
}


// put a money value in a card and make it dark
function showValue(id, amount) {
  const element = document.getElementById(id);
  element.textContent = formatMoney(amount);
  element.classList.add("has-data");
}


// the four cards: safe to spend, income, expenses, saved
function showStats() {
  const totalExpenses = getTotalExpenses(monthEntries);

  if (monthEntries.length === 0) {
    return;
  }
  showValue("total-income", monthIncome);
  showValue("total-expenses", totalExpenses);
  showValue("total-saved", getBalance(monthEntries));

  if (totalExpenses > 0) {
    document.getElementById("expenses-note").textContent =
      getPercentOfIncome(totalExpenses, monthIncome) + "% of your income";
  }
  if (monthIncome === 0) {
    return;
  }

  showValue("safe-to-spend", getSafeToSpend(monthEntries));
  document.querySelector(".stat-safe .stat-value").classList.add("has-data");
  document.getElementById("safe-note").textContent = getDaysLeft() + " days left this month";
  document.getElementById("income-note").textContent = "This month's income";
  let savedNote = getSavingsPercent(monthEntries) + "% of your income";
  if (getTotalSavings(monthEntries) > 0) {
    savedNote = savedNote + ", " + formatMoney(getTotalSavings(monthEntries)) + " in goals";
  }
  document.getElementById("saved-note").textContent = savedNote;
}


// the top 3 pieces of advice in the dark box
function showAdvice() {
  const adviceList = generateAdvice(monthEntries);
  let html = "";

  for (let i = 0; i < adviceList.length && i < 3; i++) {
    html = html + `<li><span class="advice-dot dot-${adviceList[i].level}"></span>${adviceList[i].text}</li>`;
  }
  document.getElementById("advice-list").innerHTML = html;

  document.getElementById("advisor-status").textContent = "updated just now";
  document.getElementById("advisor-title").textContent = getVerdict();
  document.getElementById("advisor-sub").textContent = "Here is what I noticed this month.";

  // they already have income, so the button adds an expense instead
  const button = document.getElementById("advisor-button");
  button.innerHTML = `Add expense <i class="btn-dot"></i>`;
}


// one sentence that sums up the month
function getVerdict() {
  if (getTotalExpenses(monthEntries) > monthIncome) {
    return "Careful, you are spending more than you earn.";
  } else if (getCategoryPercent(monthEntries, "Food") > FOOD_LIMIT) {
    return "You're on track, but food is too high.";
  } else if (getHealthScore(monthEntries) < 60) {
    return "You're close, but some spending is too high.";
  }
  return "You're on track. Keep it up.";
}


// the score inside the ring
function showHealthScore() {
  const score = getHealthScore(monthEntries);
  const scoreText = document.getElementById("health-score");

  scoreText.textContent = score;
  scoreText.classList.add("has-data");
  document.getElementById("health-label").textContent = getHealthLabel(score);

  // the css uses --score to fill the ring
  document.getElementById("ring-value").style.setProperty("--score", score);
}


// one bar for each category the money went on
function showCategories() {
  const totals = getCategoryTotals(monthEntries);
  const categories = Object.keys(totals);
  if (categories.length === 0) {
    return;
  }

  const totalExpenses = getTotalExpenses(monthEntries);
  let html = "";

  categories.forEach(function (category) {
    // bar width is this category's share of all spending
    const width = Math.round((totals[category] / totalExpenses) * 100);
    let barClass = "";
    if (getCategoryLimit(category) > 0 && getCategoryPercent(monthEntries, category) > getCategoryLimit(category)) {
      barClass = "bar-over";
    }

    html = html + `
      <div>
        <div class="category-top"><span>${category}</span><strong>${formatMoney(totals[category])}</strong></div>
        <div class="bar"><i class="${barClass}" style="width: ${width}%"></i></div>
      </div>`;
  });

  document.getElementById("category-list").innerHTML = html;
  document.getElementById("category-list").classList.remove("hidden");
  document.getElementById("category-empty").classList.add("hidden");
  document.getElementById("spent-note").textContent = "This month so far, " + formatMoney(totalExpenses) + " spent";
}


// the limit for food, fun and data, 0 for the rest
function getCategoryLimit(category) {
  if (category === "Food") {
    return FOOD_LIMIT;
  } else if (category === "Fun") {
    return FUN_LIMIT;
  } else if (category === "Data & Airtime") {
    return DATA_LIMIT;
  }
  return 0;
}


// needs 50%, wants 30%, savings 20%
function showSplit() {
  const needsPercent = getPercentOfIncome(getKindTotal(monthEntries, "need"), monthIncome);
  const wantsPercent = getPercentOfIncome(getKindTotal(monthEntries, "want"), monthIncome);
  const savingsPercent = getSavingsPercent(monthEntries);

  document.getElementById("split-note").textContent = "How your " + formatMoney(monthIncome) + " is split";
  showSplitBar("needs", needsPercent);
  showSplitBar("wants", wantsPercent);
  showSplitBar("savings", savingsPercent);
}


// fill one of the three split bars
function showSplitBar(name, percent) {
  document.getElementById(name + "-percent").textContent = percent + "%";
  // a negative saving shows as an empty bar
  document.getElementById(name + "-bar").style.width = Math.max(0, Math.min(percent, 100)) + "%";
}


// the last 5 entries, newest first
function showRecentEntries() {
  const entries = dashboardData.entries;
  if (entries.length === 0) {
    return;
  }

  let html = "";
  // new entries are added at the end, so start from the end
  for (let i = entries.length - 1; i >= 0 && i >= entries.length - 5; i--) {
    html = html + makeEntryRow(entries[i]);
  }
  document.getElementById("recent-entries").innerHTML = html;
  document.getElementById("entries-empty").classList.add("hidden");
}


// one row of the recent entries table
function makeEntryRow(entry) {
  let type = "Income";
  let amount = `<td class="right amount-in">+${formatMoney(entry.amount)}</td>`;

  if (entry.type === "expense") {
    type = entry.kind;
    amount = `<td class="right">-${formatMoney(entry.amount)}</td>`;
  } else if (entry.type === "saving") {
    type = "Saved";
    amount = `<td class="right amount-saved">${formatMoney(entry.amount)}</td>`;
  }

  return `
    <tr>
      <td>${formatDate(entry.date)}</td>
      <td>${entry.category}</td>
      <td><span class="type-badge">${type}</span></td>
      ${amount}
    </tr>`;
}


// the first savings goal, if there is one
function showGoal() {
  if (dashboardData.goals.length === 0) {
    return;
  }

  const goal = dashboardData.goals[0];
  const percent = Math.min(Math.round((goal.saved / goal.target) * 100), 100);

  document.getElementById("goal-name").textContent = goal.name;
  document.getElementById("goal-text").textContent =
    formatMoney(Math.max(goal.target - goal.saved, 0)) + " to go by " + formatDate(goal.deadline) + ".";
  document.getElementById("goal-bar").style.width = percent + "%";
  document.getElementById("goal-percent").textContent = percent + "% there";
  document.getElementById("goal-amounts").textContent = formatMoney(goal.saved) + " / " + formatMoney(goal.target);
  document.getElementById("goal-link").textContent = "See all goals";
  document.querySelector(".goal").classList.add("goal-saved");
}
