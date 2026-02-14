// backend/db.js
const users = [];    // registered users
const products = [
  { id: "p1", name: "Sneakers", price: 1500 },
  { id: "p2", name: "T-Shirt", price: 500 },
  { id: "p3", name: "Cap", price: 300 }
];
const carts = {};    // userId -> cart items
const orders = [];   // placed orders

module.exports = { users, products, carts, orders };
