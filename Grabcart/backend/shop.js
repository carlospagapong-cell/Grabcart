// backend/shop.js
const express = require("express");
const jwt = require("jsonwebtoken");
const router = express.Router();
const { products, carts, orders } = require("./db");
const { SECRET } = require("./auth");

// AUTH MIDDLEWARE
function auth(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token provided" });

  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}

// GET PRODUCTS
router.get("/products", (req, res) => {
  res.json(products);
});

// ADD TO CART
router.post("/cart", auth, (req, res) => {
  const { productId } = req.body;
  const product = products.find(p => p.id === productId);
  if (!product) return res.status(404).json({ error: "Product not found" });

  carts[req.user.id] = carts[req.user.id] || [];
  carts[req.user.id].push(product);

  res.json({ message: "Added to cart", cart: carts[req.user.id] });
});

// VIEW CART
router.get("/cart", auth, (req, res) => {
  res.json(carts[req.user.id] || []);
});

// CHECKOUT
router.post("/checkout", auth, (req, res) => {
  const cart = carts[req.user.id] || [];
  if (cart.length === 0) return res.status(400).json({ error: "Cart is empty" });

  const orderId = "GC" + Math.floor(Math.random() * 100000);
  orders.push({ orderId, userId: req.user.id, items: cart });

  carts[req.user.id] = [];

  res.json({ success: true, orderId, status: "Payment Successful" });
});

// TRACK ORDER
router.get("/track/:orderId", auth, (req, res) => {
  const order = orders.find(o => o.orderId === req.params.orderId);
  if (!order) return res.status(404).json({ error: "Order not found" });
  res.json({ status: "Delivered (Simulated)", items: order.items });
});

module.exports = router;
