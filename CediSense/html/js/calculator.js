// calculator.js: totals and percentages that the other pages use


// show a number as money, e.g. 25 becomes "₵25.00"
function formatMoney(amount) {
  return "₵" + amount.toFixed(2);
}


// show a saved date like "2026-12-02" as "2 Dec 2026"
function formatDate(dateText) {
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const parts = dateText.split("-");
  const day = Number(parts[2]);
  const month = monthNames[Number(parts[1]) - 1];
  return day + " " + month + " " + parts[0];
}


// today's date as "2026-12-16", the format date inputs use
function getTodayText() {
  const today = new Date();
  let month = String(today.getMonth() + 1);
  let day = String(today.getDate());
  if (month.length === 1) {
    month = "0" + month;
  }
  if (day.length === 1) {
    day = "0" + day;
  }
  return today.getFullYear() + "-" + month + "-" + day;
}


// keep only the entries from the current month
function getThisMonthEntries(entries) {
  const today = new Date();
  const month = today.getMonth() + 1;
  let monthText = String(month);
  if (month < 10) {
    monthText = "0" + month;
  }

  // dates are saved like "2026-12-02", so we check the start of the text
  const thisMonth = today.getFullYear() + "-" + monthText;
  const result = [];

  entries.forEach(function (entry) {
    if (entry.date.startsWith(thisMonth)) {
      result.push(entry);
    }
  });
  return result;
}


// add up all the income
function getTotalIncome(entries) {
  let total = 0;
  for (let i = 0; i < entries.length; i++) {
    if (entries[i].type === "income") {
      total = total + entries[i].amount;
    }
  }
  return total;
}


// add up all the expenses
function getTotalExpenses(entries) {
  let total = 0;
  for (let i = 0; i < entries.length; i++) {
    if (entries[i].type === "expense") {
      total = total + entries[i].amount;
    }
  }
  return total;
}


// add up the money moved into savings goals
function getTotalSavings(entries) {
  let total = 0;
  for (let i = 0; i < entries.length; i++) {
    if (entries[i].type === "saving") {
      total = total + entries[i].amount;
    }
  }
  return total;
}


// money left after spending
function getBalance(entries) {
  return getTotalIncome(entries) - getTotalExpenses(entries);
}


// total spent in each category, e.g. { Food: 720, Hostel: 600 }
function getCategoryTotals(entries) {
  const totals = {};

  entries.forEach(function (entry) {
    if (entry.type === "expense") {
      if (totals[entry.category] === undefined) {
        totals[entry.category] = 0;
      }
      totals[entry.category] = totals[entry.category] + entry.amount;
    }
  });
  return totals;
}


// total of the "need" or the "want" expenses
function getKindTotal(entries, kind) {
  let total = 0;
  entries.forEach(function (entry) {
    if (entry.type === "expense" && entry.kind === kind) {
      total = total + entry.amount;
    }
  });
  return total;
}


// what percent of the income this amount is, rounded
function getPercentOfIncome(amount, totalIncome) {
  // can't divide by zero
  if (totalIncome === 0) {
    return 0;
  }
  return Math.round((amount / totalIncome) * 100);
}
