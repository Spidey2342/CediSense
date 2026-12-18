// advice.js: turns the numbers into advice, a health score,
// a safe-to-spend amount and a forecast for the month

// the most each category should take, as a % of income
const FOOD_LIMIT = 30;
const FUN_LIMIT = 15;
const DATA_LIMIT = 10;


// how many days this month has
function getDaysInMonth() {
  const today = new Date();
  // day 0 of next month is the last day of this month
  return new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
}


// days left in the month, counting today
function getDaysLeft() {
  const today = new Date();
  return getDaysInMonth() - today.getDate() + 1;
}


// what % of income went on one category
function getCategoryPercent(entries, category) {
  const totals = getCategoryTotals(entries);
  let amount = 0;
  if (totals[category] !== undefined) {
    amount = totals[category];
  }
  return getPercentOfIncome(amount, getTotalIncome(entries));
}


// what % of income is left over (saved)
function getSavingsPercent(entries) {
  return getPercentOfIncome(getBalance(entries), getTotalIncome(entries));
}


// makes the list of advice. Each item is { level: "warning" | "caution" | "good", text: "..." }
function generateAdvice(entries) {
  const adviceList = [];
  const totalIncome = getTotalIncome(entries);
  const totalExpenses = getTotalExpenses(entries);

  if (totalIncome === 0) {
    adviceList.push({ level: "caution", text: "Add your income first so I can start advising you." });
    return adviceList;
  }

  if (totalExpenses > totalIncome) {
    const extra = totalExpenses - totalIncome;
    adviceList.push({ level: "warning", text: "You're spending " + formatMoney(extra) + " more than you earn. Cut 'want' expenses first." });
  }

  addCategoryAdvice(entries, adviceList);
  addSavingsAdvice(entries, adviceList);
  return adviceList;
}


// advice for food, fun and data
function addCategoryAdvice(entries, adviceList) {
  const foodPercent = getCategoryPercent(entries, "Food");
  const funPercent = getCategoryPercent(entries, "Fun");
  const dataPercent = getCategoryPercent(entries, "Data & Airtime");

  if (foodPercent > FOOD_LIMIT) {
    adviceList.push({ level: "warning", text: "Food is " + foodPercent + "% of your income. Try cooking with friends." });
  }
  if (funPercent > FUN_LIMIT) {
    // a weekly cap is the fun limit split over 4 weeks
    const weeklyCap = (getTotalIncome(entries) * FUN_LIMIT / 100) / 4;
    adviceList.push({ level: "caution", text: "Fun spending is " + funPercent + "%. Try a weekly cap of " + formatMoney(weeklyCap) + "." });
  }
  if (dataPercent > DATA_LIMIT) {
    adviceList.push({ level: "caution", text: "Data is " + dataPercent + "% of your income. Look for cheaper bundles." });
  }
}


// advice about saving
function addSavingsAdvice(entries, adviceList) {
  const savingsPercent = getSavingsPercent(entries);

  if (savingsPercent < 10) {
    adviceList.push({ level: "caution", text: "Try to save at least 10% of your income." });
  }
  if (savingsPercent >= 20) {
    adviceList.push({ level: "good", text: "Great job! You saved " + savingsPercent + "% this month." });
  }

  // if there is no warning at all, say so
  let hasWarning = false;
  adviceList.forEach(function (advice) {
    if (advice.level === "warning") {
      hasWarning = true;
    }
  });
  if (!hasWarning) {
    adviceList.push({ level: "good", text: "Your budget looks healthy. Keep it up!" });
  }
}


// health score from 0 to 100
function getHealthScore(entries) {
  const totalIncome = getTotalIncome(entries);
  if (totalIncome === 0) {
    return 0;
  }

  let score = 100;
  if (getTotalExpenses(entries) > totalIncome) {
    score = score - 30;
  }
  if (getSavingsPercent(entries) < 10) {
    score = score - 15;
  }
  // minus 10 for each category over its limit
  if (getCategoryPercent(entries, "Food") > FOOD_LIMIT) {
    score = score - 10;
  }
  if (getCategoryPercent(entries, "Fun") > FUN_LIMIT) {
    score = score - 10;
  }
  if (getCategoryPercent(entries, "Data & Airtime") > DATA_LIMIT) {
    score = score - 10;
  }

  if (score < 0) {
    score = 0;
  }
  return score;
}


// word that goes with the score
function getHealthLabel(score) {
  if (score >= 80) {
    return "Great";
  } else if (score >= 60) {
    return "Good";
  } else if (score >= 40) {
    return "Fair";
  } else {
    return "Needs work";
  }
}


// how much can be spent each week for the rest of the month
function getSafeToSpend(entries) {
  const totalIncome = getTotalIncome(entries);
  // plan to save 20% of income, or more if more was already put into goals
  let plannedSavings = totalIncome * 0.2;
  if (getTotalSavings(entries) > plannedSavings) {
    plannedSavings = getTotalSavings(entries);
  }
  const moneyLeft = totalIncome - getTotalExpenses(entries) - plannedSavings;

  let weeksLeft = getDaysLeft() / 7;
  if (weeksLeft < 1) {
    weeksLeft = 1;
  }

  if (moneyLeft <= 0) {
    return 0;
  }
  return moneyLeft / weeksLeft;
}


// guesses how the month will end if spending stays the same
function getForecast(entries) {
  const totalIncome = getTotalIncome(entries);
  const today = new Date();

  // average spending per day so far, times the days in the month
  const dailySpending = getTotalExpenses(entries) / today.getDate();
  const monthSpending = dailySpending * getDaysInMonth();

  const forecast = {
    dailySpending: dailySpending,
    moneyLeft: totalIncome - monthSpending,
    willRunOut: monthSpending > totalIncome,
    runOutDay: 0
  };

  // the day the money runs out is income divided by daily spending
  if (forecast.willRunOut && dailySpending > 0) {
    forecast.runOutDay = Math.floor(totalIncome / dailySpending) + 1;
  }
  return forecast;
}
