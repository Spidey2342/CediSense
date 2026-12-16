const USERS_KEY = "users";
const SESSION_KEY = "currentUser";

// Hashing with  SHA-256  not to store a plan text as password
async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(salt + password);
  const buffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buffer))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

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

async function login(email, password) {
  email = email.trim().toLowerCase();
  const user = loadData().find(u => u.email === email);
  if (!user) throw new Error("Invalid email or password");

  const hash = await hashPassword(password, user.salt);
  if (hash !== user.passwordHash) throw new Error("Invalid email or password");

  
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ id: user.id, name: user.name, email: user.email })
  );
}

function logout() {
  localStorage.removeItem(SESSION_KEY);
  window.location.href = "login.html";
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem(SESSION_KEY));
}

// Call at the top of any protected page
function requireAuth() {
  if (!getCurrentUser()) window.location.href = "login.html";
}