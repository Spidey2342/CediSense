// =====================================================================
// storage.js — saves and loads all CediSense data
// This file must be loaded FIRST on every page, because the other
// files (auth.js, calculator.js, advice.js, page files) use loadData()
// and saveData().
//
// All data is kept in localStorage under ONE key: "cedisense-data".
// localStorage can only store text, so we turn our object into text
// with JSON.stringify() when saving, and back into an object with
// JSON.parse() when loading.
// =====================================================================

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
    goals: []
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

  return data;
}


// Saves the whole data object to localStorage
function saveData(data) {
  // Turn the object into text so localStorage can store it
  const dataAsText = JSON.stringify(data);

  localStorage.setItem(STORAGE_KEY, dataAsText);
}
