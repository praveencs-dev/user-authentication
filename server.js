const express = require("express");
const bodyParser = require("body-parser");
const dotenv = require("dotenv");
const path = require("path");
const session = require("express-session");
const db = require("./db");

dotenv.config();
const app = express();

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));
app.use(
  session({
    secret: "mySecretKey",
    resave: false,
    saveUninitialized: true,
  })
);

// 🏠 Home
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// 📝 Register
app.post("/register", (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password)
    return res.send("<h3>❌ All fields required</h3><a href='/register.html'>Back</a>");

  const checkUser = "SELECT * FROM users WHERE email = ?";
  db.query(checkUser, [email], (err, results) => {
    if (err) return res.send("<h3>❌ Database Error</h3>");
    if (results.length > 0)
      return res.send("<h3>⚠️ User already registered!</h3><a href='/login.html'>Go to Login</a>");

    const sql = "INSERT INTO users (username, email, password) VALUES (?, ?, ?)";
    db.query(sql, [username, email, password], (err) => {
      if (err) return res.send("<h3>❌ Database Error</h3>");
      req.session.username = username;
      res.redirect("/dashboard.html");
    });
  });
});

// 🔑 Login
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  const sql = "SELECT * FROM users WHERE email = ? AND password = ?";
  db.query(sql, [email, password], (err, results) => {
    if (err) return res.send("<h3>❌ Database Error</h3>");
    if (results.length > 0) {
      req.session.username = results[0].username;
      res.redirect("/dashboard.html");
    } else {
      res.send("<h3>❌ Invalid Credentials</h3><a href='/login.html'>Try Again</a>");
    }
  });
});

// 👤 API to get logged-in user
app.get("/api/user", (req, res) => {
  if (req.session.username) {
    res.json({ username: req.session.username });
  } else {
    res.status(401).json({ error: "Not logged in" });
  }
});

// 🚪 Logout
app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
});

// Start server
app.listen(process.env.PORT, () => {
  console.log(`🚀 Server running on http://localhost:${process.env.PORT}`);
});
