// auth.js: sign up, log in and log out.
// This is a pretend login for our school project, the passwords are kept in
// localStorage so it is not secure. A real app would use a backend like Firebase.

const USERS_KEY = "cedisense-users";
const SESSION_KEY = "cedisense-session";


// get the list of saved accounts
function getUsers() {
  return JSON.parse(loadData(USERS_KEY)) || [];
}


// To register a user 
async function register(name, email,university, password) {
  const users = getUsers();
  //converting to lowercase to prevent the use of invaliad email
  email = email.trim().toLowerCase();

  if (users.some(u => u.email === email)) {
    throw new Error("Email already registered");
  }
  if (password.length < 8) {
    throw new Error("Password must be at least 8 characters");
  }

  const salt = crypto.randomUUID();           // unique salt per user
  const passwordHash = await hashPassword(password, salt);

  users.push({ id: crypto.randomUUID(), name, email,university, salt, passwordHash });
  saveData(USERS_KEY, JSON.stringify(users));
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
  data.user = { name: user.name, email: user.email, university: user.university };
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
