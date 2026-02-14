// backend/server.js
const express = require("express");
const cors = require("cors");

const { router: authRoutes } = require("./auth");
const shopRoutes = require("./shop");

const app = express();
app.use(cors());
app.use(express.json());

// API routes
app.use("/api", authRoutes);
app.use("/api", shopRoutes);

// Serve frontend
app.use(express.static("public")); // your existing HTML/CSS/JS

app.listen(5000, () => {
  console.log("E-commerce server running at http://localhost:5000");
});
