// backend/auth.js
const express = require("express");
const jwt = require("jsonwebtoken");
const router = express.Router();
const { users } = require("./db");

const SECRET = "ecom-secret";

// REGISTER
router.post("/register", (req, res) => {
  const { email, password } = req.body;
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ error: "User already exists" });
  }
  const user = { id: Date.now().toString(), email, password };
  users.push(user);
  res.json({ message: "Registered successfully" });
});

// LOGIN
router.post("/login", (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ error: "Invalid credentials" });

  const token = jwt.sign({ id: user.id }, SECRET);
  res.json({ token, user: { id: user.id, email: user.email } });
});

module.exports = { router, SECRET };
