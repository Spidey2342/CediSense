// insights.js: the full report for one month.
// The score and the limits come from advice.js, so this page and the
// dashboard always agree.

const monthSelect = document.getElementById("month-select");

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const TIPS_PER_PAGE = 4;

// small icons that go inside badges
const CHECK_ICON = `<svg class="icon icon-small" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>`;
const TRIANGLE_ICON = `<svg class="icon icon-small" viewBox="0 0 24 24"><path d="M12 3L2 20h20L12 3z"/><path d="M12 10v4M12 17v0"/></svg>`;
const ALERT_ICON = `<svg class="icon icon-small" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 7v6M12 16v0"/></svg>`;

// each icon is only the inside of an svg, showTips adds the rest
const TIPS = [
  { title: "Use student discounts", text: "Show your student ID for data, transport and food deals.", icon: `<path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="8.5" r="1"/>` },
  { title: "Track every cedi for 7 days", text: "A week of logs shows where small amounts go.", icon: `<path d="M12 20h9"/><path d="M16 4l4 4L8 20H4v-4L16 4z"/>` },
  { title: "MoMo separation", text: "Keep savings in a separate MoMo wallet. Out of sight, out of mind.", icon: `<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>` },
  { title: "Plan meals weekly", text: "A simple shopping list can cut food spending by up to 20%.", icon: `<path d="M4 2v6a3 3 0 0 0 6 0V2M7 2v20M17 22V2c-2 0-3 2-3 6s1 5 3 5"/>` },
  { title: "Save first, spend after", text: "Move your savings the day your allowance lands.", icon: `<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>` },
  { title: "Share rides", text: "Split a taxi with coursemates, or take a trotro when you have time.", icon: `<rect x="4" y="3" width="16" height="15" rx="2"/><path d="M4 11h16M8 18v3M16 18v3"/>` },
  { title: "Buy books second-hand", text: "Ask last year's students before you pay full price.", icon: `<path d="M4 5a2 2 0 0 1 2-2h14v18H6a2 2 0 0 1-2-2V5z"/><path d="M4 18a2 2 0 0 1 2-2h14"/>` },
  { title: "Wait a day before a want", text: "If you still want it tomorrow, check your fun budget.", icon: `<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>` },
  { title: "Carry a water bottle", text: "Refill it on campus and skip buying sachets and drinks.", icon: `<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>` },
  { title: "Set a weekly limit", text: "A week is easier to manage than a whole month.", icon: `<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>` },
  { title: "Cook in bulk", text: "Make one big pot with roommates and share the cost.", icon: `<path d="M4 10h16v7a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-7zM2 10h20M9 6V4M15 6V4"/>` },
  { title: "Use campus Wi-Fi", text: "Download lectures and updates there to save your bundle.", icon: `<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="0.5"/>` },
  { title: "Keep an emergency fund", text: "A small amount each week helps when something breaks.", icon: `<circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/>` },
  { title: "Check MoMo fees", text: "Look at the charge before you send or withdraw.", icon: `<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/>` },
  { title: "Cancel what you don't use", text: "Go through your subscriptions once a month.", icon: `<circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/>` },
  { title: "Give every goal a date", text: "A date tells you how much to save each month.", icon: `<path d="M5 22V4h13l-3 4 3 4H5"/>` }
];

// which group of four tips is showing
let tipsPage = 0;
// what the chart is showing, so it can be drawn again when the window changes
let chartData = null;

showGreeting();
fillMonthSelect();
showReport();
showTips();

monthSelect.addEventListener("change", showReport);
window.addEventListener("resize", drawFlowChart);
document.getElementById("tips-back").addEventListener("click", function () { changeTips(-1); });
document.getElementById("tips-next").addEventListener("click", function () { changeTips(1); });


// sidebar.js puts in the full name, this page says "Hi Ama"
function showGreeting() {
  const firstName = loadData().user.name.split(" ")[0];
  document.getElementById("user-name").textContent = "Hi " + firstName;
}


/* ===== MONTHS ===== */

// turns a year and month into the text dates start with, e.g. "2026-12"
function makeMonthText(year, month) {
  if (month < 10) {
    return year + "-0" + month;
  }
  return year + "-" + month;
}


// this month as "2026-12"
function getCurrentMonth() {
  const today = new Date();
  return makeMonthText(today.getFullYear(), today.getMonth() + 1);
}


// "2026-01" gives "2025-12"
function getLastMonth(monthText) {
  const parts = monthText.split("-");
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  if (month === 1) {
    return makeMonthText(year - 1, 12);
  }
  return makeMonthText(year, month - 1);
}


// how many days the month has
function countDays(monthText) {
  const parts = monthText.split("-");
  return new Date(Number(parts[0]), Number(parts[1]), 0).getDate();
}


// the day number in a saved date, "2026-12-02" gives 2
function getDay(entry) {
  return Number(entry.date.split("-")[2]);
}


// entries from one month, up to and including lastDay
function getMonthEntries(entries, monthText, lastDay) {
  return entries.filter(function (entry) {
    return entry.date.startsWith(monthText) && getDay(entry) <= lastDay;
  });
}


// this month, plus every earlier month that has entries, newest first
function fillMonthSelect() {
  const months = [getCurrentMonth()];

  loadData().entries.forEach(function (entry) {
    const month = entry.date.slice(0, 7);
    if (month !== "" && month < getCurrentMonth() && !months.includes(month)) {
      months.push(month);
    }
  });
  months.sort().reverse();

  let html = "";
  months.forEach(function (month) {
    const parts = month.split("-");
    html = html + `<option value="${month}">${MONTHS[Number(parts[1]) - 1]} ${parts[0]}</option>`;
  });
  monthSelect.innerHTML = html;
}


/* ===== WHOLE REPORT ===== */

// money without pesewas, e.g. 430.4 becomes "₵430" and -20 becomes "-₵20"
function formatCedis(amount) {
  const rounded = Math.round(amount);
  if (rounded < 0) {
    return "-₵" + Math.abs(rounded);
  }
  return "₵" + rounded;
}


// draw everything for the month that is picked
function showReport() {
  const data = loadData();
  const month = monthSelect.value;
  const days = countDays(month);
  const entries = getMonthEntries(data.entries, month, days);

  // after "Reset data" the old ticks should go too
  if (data.entries.length === 0 && data.doneAdvice) {
    data.doneAdvice = [];
    saveData(data);
  }

  // every percent is a part of income, so without it show the empty page
  if (getTotalIncome(entries) === 0) {
    showFreshReport(entries, data.goals, month);
    return;
  }

  // compare with the same days of last month, so half a month
  // is never compared with a full one
  let lastDay = 31;
  if (month === getCurrentMonth()) {
    lastDay = new Date().getDate();
  }
  const entriesSoFar = getMonthEntries(data.entries, month, lastDay);
  const oldEntries = getMonthEntries(data.entries, getLastMonth(month), lastDay);

  const score = getHealthScore(entries);
  showScore(score, "You scored " + score + ". Here's how your month looks.");
  showSavingRow(entries);
  showKindsRow(entries);
  showTrendRow(entriesSoFar, oldEntries);
  showGoalRow(entries, data.goals);
  showLever(entries);
  showRatios(entries);
  showCashFlow(entries, month);
  showAdvice(makeAdvice(entries, entriesSoFar, oldEntries, month));
}


// the same page with nothing filled in, for a month with no income yet
function showFreshReport(entries, goals, month) {
  let intro = "Add your income and expenses to get your score.";
  if (entries.length > 0) {
    intro = "Your expenses are saved. Add your income to get your score.";
  }

  showScore(0, intro);
  document.getElementById("health-label").textContent = "None yet";
  showReason("saving", 0, "0% of income", "none");
  showReason("kinds", 0, "0% / 0%", "none");
  showReason("trend", 0, "Nothing yet", "none");
  showGoalRow(entries, goals);
  document.getElementById("lever-text").textContent = "add your income on the Budget page to find yours.";

  showRatio("needs", 0, "none", "No data yet", "Aim to keep needs at 50% of your income or less.");
  showRatio("wants", 0, "none", "No data yet", "Aim to keep wants at 30% of your income or less.");
  showRatio("savings", 0, "none", "No data yet", "Aim to save at least 20% of your income.");

  chartData = { actual: [], projected: [], days: countDays(month) };
  drawFlowChart();
  showFlowStats(month === getCurrentMonth(), 0, 0, 0);
  document.getElementById("flow-finish").className = "flow-finish finish-none";
  document.getElementById("flow-finish").textContent = "No data yet";

  document.getElementById("advice-grid").innerHTML = `
    <div class="empty-state advice-empty">
      <p>No advice yet. Add your income and expenses, and your advice will appear here.</p>
      <a href="budget.html" class="btn btn-green">Go to Budget</a>
    </div>`;
}


/* ===== HEALTH SCORE ===== */

function showScore(score, intro) {
  document.getElementById("health-score").textContent = score;
  document.getElementById("health-label").textContent = getHealthLabel(score);
  const ring = document.getElementById("ring-fill");
  ring.style.strokeDasharray = score + " 100";
  // round ends leave a dot on the ring when the score is 0
  ring.style.strokeLinecap = "round";
  if (score === 0) {
    ring.style.strokeLinecap = "butt";
  }
  document.getElementById("reason-intro").textContent = intro;
}


// fill one row of the dark card. level is "good", "ok", "caution" or "none"
function showReason(name, percent, text, level) {
  const bar = document.getElementById(name + "-bar");
  const badge = document.getElementById(name + "-badge");

  bar.style.width = Math.max(0, Math.min(percent, 100)) + "%";
  bar.className = "reason-fill fill-" + level;
  document.getElementById(name + "-value").textContent = text;

  badge.className = "level-badge level-" + level;
  if (level === "good") {
    badge.innerHTML = CHECK_ICON + "Good";
  } else if (level === "ok") {
    badge.innerHTML = TRIANGLE_ICON + "OK";
  } else if (level === "caution") {
    badge.innerHTML = TRIANGLE_ICON + "Caution";
  } else {
    badge.innerHTML = "No data";
  }
}


function showSavingRow(entries) {
  const percent = getSavingsPercent(entries);
  let level = "caution";
  if (percent >= 20) {
    level = "good";
  } else if (percent >= 10) {
    level = "ok";
  }
  showReason("saving", percent, percent + "% of income", level);
}


// the rule is at most 50% on needs and 30% on wants
function showKindsRow(entries) {
  const income = getTotalIncome(entries);
  const needs = getPercentOfIncome(getKindTotal(entries, "need"), income);
  const wants = getPercentOfIncome(getKindTotal(entries, "want"), income);

  let level = "good";
  if (needs > 50 && wants > 30) {
    level = "caution";
  } else if (needs > 50 || wants > 30) {
    level = "ok";
  }
  showReason("kinds", needs, needs + "% / " + wants + "%", level);
}


// how much a category went up since last month, in %.
// Returns null if there is nothing to compare with
function getRise(entries, oldEntries, category) {
  const now = getCategoryTotals(entries)[category];
  const before = getCategoryTotals(oldEntries)[category];
  if (now === undefined || before === undefined || before === 0) {
    return null;
  }
  return Math.round(((now - before) / before) * 100);
}


// find the category that went up by the most cedis
function showTrendRow(entries, oldEntries) {
  const totals = getCategoryTotals(entries);
  const oldTotals = getCategoryTotals(oldEntries);
  let biggest = "";
  let biggestExtra = 0;

  Object.keys(totals).forEach(function (category) {
    const extra = totals[category] - oldTotals[category];
    // extra is NaN when last month had none, and NaN > 0 is false
    if (extra > biggestExtra) {
      biggest = category;
      biggestExtra = extra;
    }
  });

  if (getTotalExpenses(oldEntries) === 0) {
    showReason("trend", 0, "No last month", "none");
  } else if (biggest === "") {
    showReason("trend", 50, "Nothing went up", "good");
  } else {
    const rise = getRise(entries, oldEntries, biggest);
    let level = "ok";
    if (rise > 10) {
      level = "caution";
    }
    // a half full bar means the same as last month
    showReason("trend", 50 + rise / 2, biggest + " up " + rise + "%", level);
  }
}


// the first goal that isn't finished. Good means this month's leftover
// money covers what the goal needs each month
function showGoalRow(entries, goals) {
  if (goals.length === 0) {
    showReason("goal", 0, "No goal yet", "none");
    return;
  }

  const goal = goals.find(function (item) { return item.saved < item.target; });
  if (goal === undefined) {
    showReason("goal", 100, "All reached", "good");
    return;
  }

  const today = new Date();
  const end = new Date(goal.deadline);
  const months = (end.getFullYear() - today.getFullYear()) * 12 + (end.getMonth() - today.getMonth());
  const neededPerMonth = (goal.target - goal.saved) / Math.max(months, 1);

  let level = "caution";
  if (getBalance(entries) >= neededPerMonth) {
    level = "good";
  }
  const percent = Math.floor((goal.saved / goal.target) * 100);
  showReason("goal", percent, goal.name + " " + percent + "%", level);
}


// the score if you had spent this much less on a category
function getScoreAfterCut(entries, category, cut) {
  const changed = entries.concat({ type: "expense", category: category, amount: -cut });
  return getHealthScore(changed);
}


// the sentence for the biggest lever, with the amount and score picked out
function makeLeverText(start, cut, newScore) {
  return `${start} <b>${formatCedis(cut)}</b> to lift your score to <span class="lever-score">${newScore}</span>.`;
}


// try each possible cut and show the one that lifts the score the most
function showLever(entries) {
  const income = getTotalIncome(entries);
  const totals = getCategoryTotals(entries);
  const limits = [
    { category: "Food", name: "food", limit: FOOD_LIMIT },
    { category: "Fun", name: "fun", limit: FUN_LIMIT },
    { category: "Data & Airtime", name: "data", limit: DATA_LIMIT }
  ];

  let bestScore = getHealthScore(entries);
  let text = "keep going, you are inside every limit this month.";

  limits.forEach(function (item) {
    const spent = totals[item.category] || 0;
    const cut = Math.ceil(spent - income * item.limit / 100);
    if (cut > 0) {
      const newScore = getScoreAfterCut(entries, item.category, cut);
      if (newScore > bestScore) {
        bestScore = newScore;
        text = makeLeverText("trim " + item.name + " by", cut, newScore);
      }
    }
  });

  // spending less overall, until 10% of income is saved
  const cut = Math.ceil(income * 0.1 - getBalance(entries));
  if (cut > 0) {
    const newScore = getScoreAfterCut(entries, "Other", cut);
    if (newScore > bestScore) {
      text = makeLeverText("cut your total spending by", cut, newScore);
    }
  }

  document.getElementById("lever-text").innerHTML = text;
}


/* ===== 50/30/20 CHECK ===== */

function showRatios(entries) {
  const income = getTotalIncome(entries);
  const needs = getPercentOfIncome(getKindTotal(entries, "need"), income);
  const wants = getPercentOfIncome(getKindTotal(entries, "want"), income);
  const savings = getSavingsPercent(entries);

  if (needs > 50) {
    showRatio("needs", needs, "caution", "Over target", "Look at " + getBiggestNeed(entries) + " first, it is your biggest need.");
  } else {
    showRatio("needs", needs, "good", "On track", "Your needs fit inside half of your income.");
  }

  if (wants > 30) {
    showRatio("wants", wants, "caution", "Over target", "Hold off on extras for the rest of the month.");
  } else {
    showRatio("wants", wants, "ok", "Under budget, room to enjoy", "You have kept wants under the 30% limit.");
  }

  if (savings >= 20) {
    showRatio("savings", savings, "good", "On track", "Nice! You're saving at least the 20% target.");
  } else if (savings >= 0) {
    showRatio("savings", savings, "ok", "Below target", "Try to keep 20% of your income.");
  } else {
    showRatio("savings", savings, "caution", "Overspent", "You have spent more than you earned.");
  }
}


// fill one row of the 50/30/20 card
function showRatio(name, percent, level, label, note) {
  const bar = document.getElementById(name + "-bar");
  const status = document.getElementById(name + "-status");
  const icons = { good: CHECK_ICON, ok: TRIANGLE_ICON, caution: ALERT_ICON, none: "" };

  bar.style.width = Math.max(0, Math.min(percent, 100)) + "%";
  bar.className = "progress-fill fill-" + level;

  status.className = "ratio-status status-" + level;
  status.innerHTML = icons[level] + label + " (" + percent + "%)";
  document.getElementById(name + "-note").textContent = "\"" + note + "\"";
}


// the need category with the most money spent, in small letters
function getBiggestNeed(entries) {
  const needEntries = entries.filter(function (entry) { return entry.kind === "need"; });
  const totals = getCategoryTotals(needEntries);
  let biggest = "";

  Object.keys(totals).forEach(function (category) {
    if (biggest === "" || totals[category] > totals[biggest]) {
      biggest = category;
    }
  });
  return biggest.toLowerCase();
}


/* ===== CASH FLOW ===== */

function showCashFlow(entries, month) {
  const isCurrent = month === getCurrentMonth();
  const days = countDays(month);
  let lastDay = days;
  if (isCurrent) {
    lastDay = new Date().getDate();
  }

  // money left at the end of each day so far
  const actual = [];
  for (let day = 1; day <= lastDay; day++) {
    actual.push({ day: day, money: getBalance(getMonthEntries(entries, month, day)) });
  }

  // carry on from today, spending the same amount each day
  const left = actual[actual.length - 1].money;
  const soFar = getMonthEntries(entries, month, lastDay);
  const dailySpending = getTotalExpenses(soFar) / lastDay;
  const projected = [];
  for (let day = lastDay; day <= days; day++) {
    projected.push({ day: day, money: left - dailySpending * (day - lastDay) });
  }
  const finish = projected[projected.length - 1].money;

  chartData = { actual: actual, projected: projected, days: days };
  drawFlowChart();

  // a past month shows what was spent each day, not what is safe to spend
  let perDay = dailySpending;
  if (isCurrent) {
    perDay = Math.floor(getSafeToSpend(entries) / 7);
  }
  showFlowStats(isCurrent, left, perDay, finish);
}


// the numbers next to the chart
function showFlowStats(isCurrent, left, perDay, finish) {
  const finishBox = document.getElementById("flow-finish");
  document.getElementById("left-value").textContent = formatCedis(left);
  document.getElementById("daily-value").textContent = formatCedis(perDay);

  // "~" means about, a past month is exact
  let about = "";
  if (isCurrent) {
    about = "~";
  }

  // a past month is over, so there is nothing to forecast
  if (isCurrent) {
    document.getElementById("flow-title").textContent = "Cash flow forecast";
    document.getElementById("left-label").textContent = "Left today";
    document.getElementById("daily-label").textContent = "Daily safe spend";
    document.getElementById("projected-legend").classList.remove("hidden");
  } else {
    document.getElementById("flow-title").textContent = "Cash flow";
    document.getElementById("left-label").textContent = "Left at the end";
    document.getElementById("daily-label").textContent = "Spent per day";
    document.getElementById("projected-legend").classList.add("hidden");
  }

  if (finish >= 0) {
    finishBox.className = "flow-finish finish-good";
    finishBox.innerHTML = CHECK_ICON + "Finish: " + about + formatCedis(finish);
  } else {
    finishBox.className = "flow-finish finish-bad";
    finishBox.innerHTML = ALERT_ICON + "Short: " + about + formatCedis(-finish);
  }
}


// pick a round gap between the grid lines: 1, 2 or 5, then 10, 20, 50 and so on
function getGridStep(range) {
  let size = 1;
  while (true) {
    if (range / size <= 5) { return size; }
    if (range / (size * 2) <= 5) { return size * 2; }
    if (range / (size * 5) <= 5) { return size * 5; }
    size = size * 10;
  }
}


// draw the line chart as an svg, using the numbers in chartData
function drawFlowChart() {
  const actual = chartData.actual;
  const projected = chartData.projected;
  const days = chartData.days;
  const box = document.getElementById("flow-chart");
  const width = box.clientWidth;
  const height = 225;
  const left = 52;
  const right = width - 8;
  const top = 10;
  const bottom = height - 26;

  // find the highest and lowest money, then round them to the grid
  let highest = 0;
  let lowest = 0;
  actual.concat(projected).forEach(function (point) {
    highest = Math.max(highest, point.money);
    lowest = Math.min(lowest, point.money);
  });
  // with no money to show, still draw an empty grid up to ₵1000
  if (highest === lowest) {
    highest = 1000;
  }
  const step = getGridStep(highest - lowest);
  highest = Math.ceil(highest / step) * step;
  lowest = Math.floor(lowest / step) * step;

  // turn a day and an amount into a place on the chart
  function getX(day) {
    return left + (day - 1) / (days - 1) * (right - left);
  }
  function getY(money) {
    return bottom - (money - lowest) / (highest - lowest) * (bottom - top);
  }
  function makePoints(list) {
    return list.map(function (point) {
      return getX(point.day).toFixed(1) + "," + getY(point.money).toFixed(1);
    }).join(" ");
  }

  let html = "";
  // the design has no label for zero, so only show it when the line goes under it
  let firstLine = lowest;
  if (lowest === 0) {
    firstLine = step;
  }
  for (let money = firstLine; money <= highest; money = money + step) {
    let lineClass = "grid-line";
    if (money === 0) {
      lineClass = "zero-line";
    }
    html = html + `<line class="${lineClass}" x1="${left}" x2="${right}" y1="${getY(money)}" y2="${getY(money)}"/>
      <text x="${left - 8}" y="${getY(money) + 4}" text-anchor="end">${formatCedis(money)}</text>`;
  }
  [10, 20, 30].forEach(function (day) {
    // February has no day 30
    if (day <= days) {
      html = html + `<text x="${getX(day)}" y="${height - 6}" text-anchor="middle">${day}</text>`;
    }
  });

  html = html + `<polyline class="chart-projected" points="${makePoints(projected)}"/>
    <polyline class="chart-actual" points="${makePoints(actual)}"/>`;

  // hover strips, the first projected day is today so skip it
  const stripWidth = (right - left) / (days - 1);
  actual.concat(projected.slice(1)).forEach(function (point) {
    html = html + `<rect class="day-strip" x="${getX(point.day) - stripWidth / 2}" y="${top}" width="${stripWidth}" height="${bottom - top}">
      <title>Day ${point.day}: ${formatCedis(point.money)}</title></rect>`;
  });

  let summary = "Empty chart, no entries yet";
  if (projected.length > 0) {
    summary = "Money left each day, ending the month at " + formatCedis(projected[projected.length - 1].money);
  }
  box.innerHTML = `<svg viewBox="0 0 ${width} ${height}" height="${height}" role="img" aria-label="${summary}">${html}</svg>`;
}


/* ===== ADVICE CARDS ===== */

// makes the list of cards. The limits are the same ones advice.js uses
function makeAdvice(entries, entriesSoFar, oldEntries, month) {
  const list = [];
  const income = getTotalIncome(entries);
  const totals = getCategoryTotals(entries);
  const food = totals["Food"] || 0;
  const fun = totals["Fun"] || 0;
  const data = totals["Data & Airtime"] || 0;
  const foodPercent = getCategoryPercent(entries, "Food");
  const funPercent = getCategoryPercent(entries, "Fun");
  const dataPercent = getCategoryPercent(entries, "Data & Airtime");
  const savings = getSavingsPercent(entries);
  const balance = getBalance(entries);

  // overspending and saving
  if (balance < 0) {
    list.push({ id: "overspent", level: "warning", title: "You are spending more than you earn", text: "You are " + formatCedis(-balance) + " over your income this month.", action: "Pause 'want' spending" });
  } else if (savings >= 20) {
    list.push({ id: "savings", level: "good", title: "Savings are on track", text: "You have " + formatCedis(balance) + " left, which is " + savings + "% of income.", action: "Move " + formatCedis(income * 0.2) + " to savings" });
  } else {
    list.push({ id: "savings", level: "caution", title: "Savings are below 20%", text: "You have " + savings + "% of your income left. The target is " + formatCedis(income * 0.2) + ".", action: "Save before you spend" });
  }

  // food
  if (foodPercent > FOOD_LIMIT) {
    list.push({ id: "food", level: "warning", title: "Food is " + foodPercent + "% of income", text: "You spent " + formatCedis(food) + " on food. Try to stay under " + formatCedis(income * FOOD_LIMIT / 100) + ".", action: "Cook with friends" });
  } else if (food > 0) {
    list.push({ id: "food", level: "good", title: "Food is under control", text: "You spent " + formatCedis(food) + " on food, " + foodPercent + "% of income.", action: "Plan next week's meals" });
  }

  // fun, with the limit split over 4 weeks
  const weeklyFun = formatCedis(income * FUN_LIMIT / 100 / 4);
  if (funPercent > FUN_LIMIT) {
    list.push({ id: "fun", level: "caution", title: "Fun budget is tight", text: "Fun is " + funPercent + "% of income. A weekly cap of " + weeklyFun + " keeps it in check.", action: "Set a " + weeklyFun + " fun limit" });
  } else if (fun > 0) {
    list.push({ id: "fun", level: "good", title: "Fun is within budget", text: "You spent " + formatCedis(fun) + " on fun, " + funPercent + "% of income.", action: "Stay under " + weeklyFun + " a week" });
  }

  // data
  if (dataPercent > DATA_LIMIT) {
    list.push({ id: "data", level: "caution", title: "Data bundles creeping up", text: "Data and airtime cost " + formatCedis(data) + ", " + dataPercent + "% of income. Look for cheaper bundles.", action: "Cap data at " + formatCedis(income * DATA_LIMIT / 100) });
  } else if (data > 0) {
    list.push({ id: "data", level: "good", title: "Data costs are low", text: "Data and airtime cost " + formatCedis(data) + ", " + dataPercent + "% of income.", action: "Keep the same bundle" });
  }

  // transport, compared with last month
  const transportRise = getRise(entriesSoFar, oldEntries, "Transport");
  if (transportRise !== null && transportRise > 10) {
    list.push({ id: "transport", level: "warning", title: "Transport above usual", text: "Transport is up " + transportRise + "% on last month, at " + formatCedis(totals["Transport"]) + ".", action: "Review travel habits" });
  }

  // hostel
  if (totals["Hostel"] > 0) {
    list.push({ id: "hostel", level: "good", title: "Hostel is paid", text: "You logged " + formatCedis(totals["Hostel"]) + " for your hostel this month.", action: "Keep the receipt" });
  }

  // put the month and level in the id, so a tick only counts for this advice
  const doneList = loadData().doneAdvice || [];
  list.forEach(function (advice) {
    advice.id = month + "-" + advice.id + "-" + advice.level;
    advice.done = doneList.includes(advice.id);
  });

  // warnings first, then cautions, then good news
  const order = ["warning", "caution", "good"];
  list.sort(function (a, b) { return order.indexOf(a.level) - order.indexOf(b.level); });
  return list;
}


// draw one card for each piece of advice
function showAdvice(list) {
  let html = "";
  list.forEach(function (advice) {
    html = html + makeAdviceCard(advice);
  });

  document.getElementById("advice-grid").innerHTML = html;
  document.querySelectorAll(".advice-action input").forEach(function (box) {
    box.addEventListener("change", saveTick);
  });
}


// html for one advice card
function makeAdviceCard(advice) {
  const icons = { good: CHECK_ICON, caution: TRIANGLE_ICON, warning: ALERT_ICON };
  let doneClass = "";
  let checked = "";
  if (advice.done) {
    doneClass = "done";
    checked = "checked";
  }

  return `
    <article class="advice-card advice-${advice.level} ${doneClass}">
      <span class="advice-tag">${icons[advice.level]}${advice.level}</span>
      <h3>${advice.title}</h3>
      <p>${advice.text}</p>
      <label class="advice-action">
        <span>${advice.action}</span>
        <input type="checkbox" data-id="${advice.id}" ${checked}>
      </label>
    </article>`;
}


// remember which advice has been ticked
function saveTick(event) {
  const box = event.target;
  box.closest(".advice-card").classList.toggle("done", box.checked);
  const data = loadData();

  // take the id out first, then add it back if the box is ticked
  data.doneAdvice = (data.doneAdvice || []).filter(function (id) {
    return id !== box.dataset.id;
  });
  if (box.checked) {
    data.doneAdvice.push(box.dataset.id);
  }
  saveData(data);
}


/* ===== TIPS ===== */

// go forward (1) or back (-1) one group of tips
function changeTips(amount) {
  tipsPage = tipsPage + amount;
  showTips();
}


function showTips() {
  const pageCount = Math.ceil(TIPS.length / TIPS_PER_PAGE);
  const start = tipsPage * TIPS_PER_PAGE;
  let tipsHtml = "";
  let dotsHtml = "";

  TIPS.slice(start, start + TIPS_PER_PAGE).forEach(function (tip) {
    tipsHtml = tipsHtml + `
      <div class="tip">
        <span class="tip-icon"><svg class="icon" viewBox="0 0 24 24">${tip.icon}</svg></span>
        <h3>${tip.title}</h3>
        <p>${tip.text}</p>
      </div>`;
  });

  for (let i = 0; i < pageCount; i++) {
    if (i === tipsPage) {
      dotsHtml = dotsHtml + `<span class="selected"></span>`;
    } else {
      dotsHtml = dotsHtml + `<span></span>`;
    }
  }

  document.getElementById("tips-grid").innerHTML = tipsHtml;
  document.getElementById("tips-dots").innerHTML = dotsHtml;
  document.getElementById("tips-back").disabled = tipsPage === 0;
  document.getElementById("tips-next").disabled = tipsPage === pageCount - 1;
}
