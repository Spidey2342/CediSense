// auth.js: sign up, log in and log out.
// This is a pretend login for our school project, the passwords are kept in
// localStorage so it is not secure. A real app would use a backend like Firebase.

const USERS_KEY = "cedisense-users";
const SESSION_KEY = "cedisense-session";


// get the list of saved accounts
function getUsers() {
  const savedText = localStorage.getItem(USERS_KEY);

  if (savedText === null) {
    return [];
  }
  return JSON.parse(savedText);
}


// find the account with this email, or null if there is none
function findUser(email) {
  const users = getUsers();

  for (let i = 0; i < users.length; i++) {
    if (users[i].email === email) {
      return users[i];
    }
  }
  return null;
}


// create a new account. Returns an error message, or "" if it worked
// level is what the student picked, like "Level 200"
function signUp(name, email, university, password, level) {
  // emails are saved in lowercase so "Ama@mail.com" and "ama@mail.com" match
  email = email.trim().toLowerCase();

  if (name === "" || email === "" || university === "" || level === "" || password === "") {
    return "Please fill in all the fields";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (findUser(email) !== null) {
    return "This email already has an account";
  }

  const users = getUsers();
  users.push({ name: name, email: email, university: university, level: level, password: password });
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  return "";
}


// log in with email and password. Returns an error message, or "" if it worked
function logIn(email, password) {
  email = email.trim().toLowerCase();
  const user = findUser(email);

  if (user === null || user.password !== password) {
    return "Email or password is incorrect";
  }

  // remember who is logged in
  localStorage.setItem(SESSION_KEY, email);

  // put this user's details into the app data so the pages can show their name
  const data = loadData();
  data.user = { name: user.name, email: user.email, university: user.university, level: user.level };
  saveData(data);

  return "";
}


// log out and go back to the login page
function logOut() {
  localStorage.removeItem(SESSION_KEY);
  window.location.href = "login.html";
}


// put this at the top of the app pages so only logged in users can see them
function requireLogin() {
  if (localStorage.getItem(SESSION_KEY) === null) {
    window.location.href = "login.html";
  }
}
