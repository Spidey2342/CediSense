// sidebar.js: the sidebar is the same on every app page, so this file
// fills in the user's name and makes "Log out" and "Reset data" work.
// Load it after storage.js and auth.js.

requireLogin();
showUserInSidebar();
connectSidebarLinks();


// show the logged in user's name, initials and university
function showUserInSidebar() {
  const user = loadData().user;
  if (user.name === "") {
    return;
  }

  document.getElementById("user-name").textContent = user.name;
  // older accounts were made before the level field, so they only show the university
  let detail = user.university + " student";
  if (user.level) {
    detail = user.level + ", " + user.university;
  }
  document.getElementById("user-university").textContent = detail;
  document.getElementById("user-initials").textContent = getInitials(user.name);
}


// "Ama Mensah" becomes "AM"
function getInitials(name) {
  const words = name.split(" ");
  let initials = "";

  for (let i = 0; i < words.length && i < 2; i++) {
    initials = initials + words[i].charAt(0);
  }
  return initials.toUpperCase();
}


// make the two links at the bottom of the sidebar work
function connectSidebarLinks() {
  document.getElementById("logout-link").addEventListener("click", function (event) {
    event.preventDefault();
    logOut();
  });

  document.getElementById("reset-data").addEventListener("click", resetData);
}


// delete all entries and goals, after asking first
function resetData(event) {
  event.preventDefault();

  if (confirm("Delete all your entries and goals? This can't be undone.")) {
    const data = loadData();
    data.entries = [];
    data.goals = [];
    saveData(data);
    location.reload();
  }
}
