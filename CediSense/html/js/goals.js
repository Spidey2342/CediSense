// goals.js: create savings goals, add money to them and check
// that this month's income can pay for them

const goalForm = document.getElementById("goal-form");

showGoals();
goalForm.addEventListener("submit", addGoal);


// save a new goal from the form
function addGoal(event) {
  event.preventDefault();

  const target = Number(document.getElementById("target-amount").value);
  const saved = Number(document.getElementById("saved-amount").value);
  if (target <= 0 || saved < 0) {
    alert("Enter a target above ₵0 and a saved amount of ₵0 or more.");
    return;
  }

  const goal = {
    id: Date.now(),
    name: document.getElementById("goal-name").value.trim(),
    target: target,
    saved: saved,
    deadline: document.getElementById("deadline").value
  };

  const data = loadData();
  data.goals.push(goal);
  saveData(data);

  goalForm.reset();
  showGoals();
}


// how many months from today until the deadline, at least 1
function getMonthsLeft(deadline) {
  const today = new Date();
  const end = new Date(deadline);
  const months = (end.getFullYear() - today.getFullYear()) * 12 + (end.getMonth() - today.getMonth());

  if (months < 1) {
    return 1;
  }
  return months;
}


// how much a goal needs each month to finish on time, 0 if it is done.
// It uses what was saved before this month, so the amount doesn't
// shrink every time money is added
function getNeededPerMonth(goal, monthEntries) {
  const savedBefore = goal.saved - getSavedThisMonth(monthEntries, goal.id);
  const left = goal.target - savedBefore;
  if (left <= 0) {
    return 0;
  }
  return left / getMonthsLeft(goal.deadline);
}


// money put into one goal this month
function getSavedThisMonth(monthEntries, goalId) {
  let total = 0;
  monthEntries.forEach(function (entry) {
    if (entry.type === "saving" && entry.goalId === goalId) {
      total = total + entry.amount;
    }
  });
  return total;
}


// money left this month that has not gone into a goal yet
function getMoneyFree(monthEntries) {
  return getBalance(monthEntries) - getTotalSavings(monthEntries);
}


// draw every goal card and the advice under it
function showGoals() {
  const data = loadData();
  const goals = data.goals;
  const monthEntries = getThisMonthEntries(data.entries);
  let cardsHtml = "";
  let adviceHtml = "";

  goals.forEach(function (goal) {
    cardsHtml = cardsHtml + makeGoalCard(goal, monthEntries);
    adviceHtml = adviceHtml + makeGoalAdvice(goal, monthEntries);
  });

  document.getElementById("goals-list").innerHTML = cardsHtml;
  document.getElementById("goal-advice").innerHTML = adviceHtml;
  showMoneyCheck(goals, monthEntries);

  // show the empty boxes only when there are no goals
  if (goals.length === 0) {
    document.getElementById("empty-goals").classList.remove("hidden");
    document.getElementById("empty-advice").classList.remove("hidden");
  } else {
    document.getElementById("empty-goals").classList.add("hidden");
    document.getElementById("empty-advice").classList.add("hidden");
  }

  // the cards are new each time, so connect their buttons again
  const deleteButtons = document.querySelectorAll(".delete-button");
  deleteButtons.forEach(function (button) {
    button.addEventListener("click", deleteGoal);
  });

  const savingForms = document.querySelectorAll(".add-saving-form");
  savingForms.forEach(function (form) {
    form.addEventListener("submit", addSavings);
  });
}


// html for one goal card
function makeGoalCard(goal, monthEntries) {
  const percent = Math.min(Math.round((goal.saved / goal.target) * 100), 100);
  let savingForm = "";

  // finished goals don't need the add savings box
  if (goal.saved < goal.target) {
    savingForm = `
      <form class="add-saving-form" data-id="${goal.id}">
        <label for="add-${goal.id}">Add savings (GH₵)</label>
        <div class="add-saving-row">
          <input type="number" id="add-${goal.id}" class="input" min="0.01" step="0.01" placeholder="e.g. 50" required>
          <button type="submit" class="btn btn-green">Add</button>
        </div>
      </form>`;
  }

  return `
    <div class="goal-card">
      <div class="goal-name">
        <span>${goal.name}</span>
        <button type="button" class="delete-button" data-id="${goal.id}">Delete</button>
      </div>
      <p class="goal-amount">${formatMoney(goal.saved)} <span class="goal-target">/ ${formatMoney(goal.target)}</span></p>
      <div class="progress">
        <div class="progress-fill" style="width: ${percent}%;"></div>
      </div>
      <div class="goal-footer">
        <span>${percent}% there</span>
        <span>By ${formatDate(goal.deadline)}</span>
      </div>
      <p class="goal-month">This month: ${formatMoney(getSavedThisMonth(monthEntries, goal.id))} of ${formatMoney(getNeededPerMonth(goal, monthEntries))} saved</p>
      ${savingForm}
    </div>`;
}


// one line of advice: how much to save each month
function makeGoalAdvice(goal, monthEntries) {
  if (goal.saved >= goal.target) {
    return `<p class="goal-advice-row">You have reached your ${goal.name} goal. Well done!</p>`;
  }

  const perMonth = getNeededPerMonth(goal, monthEntries);
  // what is still needed this month after what was already added
  const stillNeeded = perMonth - getSavedThisMonth(monthEntries, goal.id);

  let text = "Save " + formatMoney(perMonth) + " a month to reach " + goal.name + " by " + formatDate(goal.deadline) + ".";
  if (stillNeeded <= 0) {
    text = text + " You have already saved enough for this month.";
  } else {
    text = text + " " + formatMoney(stillNeeded) + " still to go this month.";
  }

  return `<p class="goal-advice-row">${text}</p>`;
}


// compare what the goals need each month with the money left this month
function showMoneyCheck(goals, monthEntries) {
  const checkBox = document.getElementById("goal-check");
  const moneyLeft = getBalance(monthEntries);
  let needed = 0;

  // finished goals don't need any more money
  goals.forEach(function (goal) {
    if (goal.saved < goal.target) {
      needed = needed + getNeededPerMonth(goal, monthEntries);
    }
  });

  checkBox.classList.remove("check-good", "check-short");

  if (needed === 0) {
    checkBox.classList.add("hidden");
    return;
  }
  checkBox.classList.remove("hidden");

  if (getTotalIncome(monthEntries) === 0) {
    checkBox.innerHTML = `Add your income on the <a href="budget.html">Budget page</a> so I can check if you can afford your goals.`;
    return;
  }

  if (moneyLeft >= needed) {
    checkBox.classList.add("check-good");
    checkBox.textContent = "You have " + formatMoney(moneyLeft) + " left this month after spending. That covers the " +
      formatMoney(needed) + " your goals need.";
  } else {
    // the same rule as the goal row on the Insights page
    const short = needed - Math.max(moneyLeft, 0);
    checkBox.classList.add("check-short");
    checkBox.textContent = "Your goals need " + formatMoney(needed) + " a month but you only have " +
      formatMoney(Math.max(moneyLeft, 0)) + " left this month. That is " + formatMoney(short) +
      " short. Move a target date later or cut some spending.";
  }
}


// put money into a goal and record it in the budget as a saving
function addSavings(event) {
  event.preventDefault();

  const id = Number(event.target.dataset.id);
  const amount = Number(document.getElementById("add-" + id).value);
  if (amount <= 0) {
    alert("Enter an amount above ₵0.");
    return;
  }

  const data = loadData();
  const monthEntries = getThisMonthEntries(data.entries);
  const moneyFree = getMoneyFree(monthEntries);

  // it may be older savings, so only warn and let them choose
  if (amount > moneyFree) {
    const ok = confirm("You only have " + formatMoney(Math.max(moneyFree, 0)) +
      " left this month that is not in a goal yet. Add " + formatMoney(amount) + " anyway?");
    if (!ok) {
      return;
    }
  }

  let goalName = "";
  data.goals.forEach(function (goal) {
    if (goal.id === id) {
      goal.saved = goal.saved + amount;
      goalName = goal.name;
    }
  });

  // the Budget page, Dashboard and safe to spend all read this entry
  data.entries.push({
    id: Date.now(),
    type: "saving",
    category: "Savings",
    amount: amount,
    kind: "",
    date: getTodayText(),
    note: goalName,
    goalId: id
  });

  saveData(data);
  showGoals();
}


// remove a goal after asking
function deleteGoal(event) {
  if (!confirm("Delete this goal?")) {
    return;
  }

  const id = Number(event.target.dataset.id);
  const data = loadData();
  const keptGoals = [];
  data.goals.forEach(function (goal) {
    if (goal.id !== id) {
      keptGoals.push(goal);
    }
  });

  data.goals = keptGoals;
  saveData(data);
  showGoals();
}
