// storage.js: saves and loads all the CediSense data.
// Load this file first on every page, the other js files use it.
// localStorage only stores text, so we use JSON.stringify to save
// and JSON.parse to load.

// The name (key) we use to save our data in localStorage
const STORAGE_KEY = "cedisense-data";


// Creates a new, empty data object for a user who has nothing saved yet
function createEmptyData() {
  const emptyData = {
    user: {
      name: "",
      email: "",
      university: ""
    },
    entries: [],
    goals: [],
    users: []
  };

  return emptyData;
}


// Loads the saved data from localStorage and returns it as an object.
// If nothing has been saved yet, it returns empty data instead.
function loadData() {
  const savedText = localStorage.getItem(STORAGE_KEY);

  // Nothing saved yet (first time using the app)
  if (savedText === null) {
    return createEmptyData();
  }

  // Turn the saved text back into a JavaScript object
  const data = JSON.parse(savedText);

  // Make sure every part exists, in case some was never saved
  if (!data.user) {
    data.user = { name: "", email: "", university: "" };
  }
  if (!data.entries) {
    data.entries = [];
  }
  if (!data.goals) {
    data.goals = [];
  }
  if (!data.users) {
  data.users = [];
}

  return data;
}


// Saves the whole data object to localStorage
function saveData(data) {
  // Turn the object into text so localStorage can store it
  const dataAsText = JSON.stringify(data);
  localStorage.setItem(STORAGE_KEY, dataAsText);
}
