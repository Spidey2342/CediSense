// goals.js: create savings goals and show how far along each one is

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


// draw every goal card and the advice under it
function showGoals() {
  const goals = loadData().goals;
  let cardsHtml = "";
  let adviceHtml = "";

  goals.forEach(function (goal) {
    cardsHtml = cardsHtml + makeGoalCard(goal);
    adviceHtml = adviceHtml + makeGoalAdvice(goal);
  });

  document.getElementById("goals-list").innerHTML = cardsHtml;
  document.getElementById("goal-advice").innerHTML = adviceHtml;

  // show the empty boxes only when there are no goals
  if (goals.length === 0) {
    document.getElementById("empty-goals").classList.remove("hidden");
    document.getElementById("empty-advice").classList.remove("hidden");
  } else {
    document.getElementById("empty-goals").classList.add("hidden");
    document.getElementById("empty-advice").classList.add("hidden");
  }

  const deleteButtons = document.querySelectorAll(".delete-button");
  deleteButtons.forEach(function (button) {
    button.addEventListener("click", deleteGoal);
  });
}


// html for one goal card
function makeGoalCard(goal) {
  const percent = Math.min(Math.round((goal.saved / goal.target) * 100), 100);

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
    </div>`;
}


// one line of advice: how much to save each month
function makeGoalAdvice(goal) {
  const left = goal.target - goal.saved;
  let text = "";

  if (left <= 0) {
    text = "You have reached your " + goal.name + " goal. Well done!";
  } else {
    // spread what is left evenly over the months
    const perMonth = left / getMonthsLeft(goal.deadline);
    text = "Save " + formatMoney(perMonth) + " a month to reach " + goal.name + " by " + formatDate(goal.deadline) + ".";
  }

  return `<p class="goal-advice-row">${text}</p>`;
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
