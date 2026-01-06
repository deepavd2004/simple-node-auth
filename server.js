const express = require("express");
const session = require("express-session");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
const PORT = 3000;

// Simple in-memory "database"
const users = []; // { username, password }

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use(
  session({
    secret: "simple-secret-key",
    resave: false,
    saveUninitialized: false
  })
);

// Serve static files (HTML, CSS, JS)
app.use(express.static(path.join(__dirname, "public")));

// Middleware to check login
function requireLogin(req, res, next) {
  if (req.session && req.session.username) {
    next();
  } else {
    res.redirect("/login.html");
  }
}

// API: Register
app.post("/api/register", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: "All fields required" });
  }

  const existing = users.find(u => u.username === username);
  if (existing) {
    return res.status(400).json({ success: false, message: "User already exists" });
  }

  users.push({ username, password });
  return res.json({ success: true, message: "Registered successfully" });
});

// API: Login
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;

  const user = users.find(
    u => u.username === username && u.password === password
  );

  if (!user) {
    return res.status(401).json({ success: false, message: "Invalid credentials" });
  }

  req.session.username = user.username;
  return res.json({ success: true, message: "Login successful" });
});

// API: Get current user
app.get("/api/me", (req, res) => {
  if (req.session && req.session.username) {
    return res.json({ loggedIn: true, username: req.session.username });
  }
  return res.json({ loggedIn: false });
});

// API: Logout
app.post("/api/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true });
  });
});

// Protected main page route (optional, HTML file already uses JS check)
app.get("/", (req, res) => {
  // choose which page you want as the first page:
  res.redirect("/register.html");   // or "/login.html"
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
