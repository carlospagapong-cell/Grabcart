// ==== MAIN JS FOR GRABCART (with quantity control, remove, and flying animation) ====

document.addEventListener("DOMContentLoaded", () => {
  const cartItems = [];
  const cartDropdown = document.querySelectorAll(".cart-dropdown");
  const cartButtons = document.querySelectorAll(".item-button");
  const cartCountElems = document.querySelectorAll("#cart-count");
  const checkoutButton = document.getElementById("checkout-button");
  const cartBox = document.querySelector(".cart-box");

  // Added: Session ID for backend (no login)
  const sessionId = localStorage.getItem('sessionId') || `session-${Math.random().toString(36).substr(2, 9)}`;
  localStorage.setItem('sessionId', sessionId);

  // Added: Load products from backend (optional)
  async function loadProducts() {
    try {
      const response = await fetch('/api/products');
      if (!response.ok) throw new Error('Failed to load products');
      const products = await response.json();
      // Optional: Use products to update HTML dynamically if needed
    } catch (error) {
      console.error('Error loading products:', error);
      // Fallback: Static HTML works
    }
  }

  // ---------- ADD TO CART WITH FLYING ANIMATION ----------
  cartButtons.forEach((button) => {
    button.addEventListener("click", async () => {
      const name = button.dataset.name;
      const price = parseFloat(button.dataset.price);
      const productImage = button.closest(".item-container").querySelector(".item-image");

      flyToCart(productImage);

      const existingItem = cartItems.find((item) => item.name === name);
      if (existingItem) {
        existingItem.quantity++;
      } else {
        cartItems.push({ name, price, quantity: 1 });
      }
      updateCartDisplay();

      // Added: Sync with backend
      try {
        await fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'session-id': sessionId },
          body: JSON.stringify({ productId: 'static-id', quantity: 1 }), // Use static ID or from data attribute
        });
      } catch (error) {
        console.error('Error syncing cart:', error);
      }
    });
  });

  function flyToCart(image) {
    const imgClone = image.cloneNode(true);
    const rect = image.getBoundingClientRect();
    imgClone.style.position = "fixed";
    imgClone.style.top = rect.top + "px";
    imgClone.style.left = rect.left + "px";
    imgClone.style.width = rect.width + "px";
    imgClone.style.height = rect.height + "px";
    imgClone.style.transition = "all 0.8s ease-in-out";
    imgClone.style.zIndex = 1000;
    document.body.appendChild(imgClone);

    const cartRect = cartBox.getBoundingClientRect();
    requestAnimationFrame(() => {
      imgClone.style.top = cartRect.top + "px";
      imgClone.style.left = cartRect.left + "px";
      imgClone.style.width = "30px";
      imgClone.style.height = "30px";
      imgClone.style.opacity = 0.5;
    });

    imgClone.addEventListener("transitionend", () => {
      imgClone.remove();
      cartCountElems.forEach((countElem) => {
        countElem.classList.add("bounce");
        setTimeout(() => countElem.classList.remove("bounce"), 300);
      });
    });
  }

  // ---------- UPDATE CART DISPLAY ----------
  function updateCartDisplay() {
    let total = 0;
    const cartListElems = document.querySelectorAll("#cart-items");
    cartListElems.forEach((cartList) => {
      cartList.innerHTML = "";
      cartItems.forEach((item, index) => {
        const li = document.createElement("li");

        li.innerHTML = `
          ${item.name} - ₱${item.price.toFixed(2)}
          <span class="quantity-controls">
            <button class="decrease" data-index="${index}">-</button>
            <span class="qty">${item.quantity}</span>
            <button class="increase" data-index="${index}">+</button>
          </span>
          <button class="remove" data-index="${index}">❌</button>
        `;

        cartList.appendChild(li);
        total += item.price * item.quantity;
      });

      // Add event listeners for + / - / remove
      cartList.querySelectorAll(".increase").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = btn.dataset.index;
          cartItems[idx].quantity++;
          updateCartDisplay();
          // Added: Sync with backend
          fetch('/api/cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'session-id': sessionId },
            body: JSON.stringify({ productId: 'static-id', quantity: 1 }),
          }).catch(error => console.error('Error syncing:', error));
        });
      });
      cartList.querySelectorAll(".decrease").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = btn.dataset.index;
          if (cartItems[idx].quantity > 1) {
            cartItems[idx].quantity--;
          } else {
            cartItems.splice(idx, 1);
          }
          updateCartDisplay();
          // Added: Sync with backend
          fetch('/api/cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'session-id': sessionId },
            body: JSON.stringify({ productId: 'static-id', quantity: cartItems[idx]?.quantity || 0 }),
          }).catch(error => console.error('Error syncing:', error));
        });
      });
      cartList.querySelectorAll(".remove").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = btn.dataset.index;
          cartItems.splice(idx, 1);
          updateCartDisplay();
        });
      });
    });

    const totalQty = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    cartCountElems.forEach((countElem) => (countElem.textContent = totalQty));

    const cartTotalElems = document.querySelectorAll("#cart-total");
    cartTotalElems.forEach((totalElem) => {
      totalElem.textContent = `Total: ₱${total.toFixed(2)}`;
    });
  }

  // ---------- CHECKOUT MODAL ----------
  const checkoutModal = document.getElementById("checkout-modal");
  const confirmCheckoutBtn = document.getElementById("confirm-checkout");
  const closeCheckout = document.querySelector(".close-button");
  const checkoutItemsList = document.getElementById("checkout-items");
  const checkoutTotalElem = document.getElementById("checkout-total");
  const confirmationMsg = document.getElementById("confirmation-message");
  const sampleOrders = {};

  checkoutButton.addEventListener("click", () => {
    checkoutItemsList.innerHTML = "";
    let total = 0;
    cartItems.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = `${item.name} x ${item.quantity} - ₱${(
        item.price * item.quantity
      ).toFixed(2)}`;
      checkoutItemsList.appendChild(li);
      total += item.price * item.quantity;
    });
    checkoutTotalElem.textContent = `Total: ₱${total.toFixed(2)}`;
    confirmationMsg.style.display = "none";
    checkoutModal.style.display = "flex";
  });

  closeCheckout.addEventListener("click", () => {
    checkoutModal.style.display = "none";
  });

  confirmCheckoutBtn.addEventListener("click", async () => {
    if (cartItems.length === 0) return;
    const randomNum = Math.floor(10000 + Math.random() * 90000);
    const orderId = `GC${randomNum}`;
    const statuses = ["Processing", "Shipped", "Delivered"];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    sampleOrders[orderId] = status;

    confirmationMsg.innerHTML = `✅ Your order is confirmed!<br>Order ID: <strong>${orderId}</strong>`;
    confirmationMsg.style.display = "block";

    cartItems.length = 0;
    updateCartDisplay();

    // Added: Sync checkout with backend
    try {
      await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'session-id': sessionId },
      });
    } catch (error) {
      console.error('Error syncing checkout:', error);
    }
  });

  window.addEventListener("click", (e) => {
    if (e.target === checkoutModal) checkoutModal.style.display = "none";
  });

  // ---------- TRACK ORDER MODAL ----------
  const trackModal = document.getElementById("track-modal");
  const trackOrderLink = document.querySelector("#track-order-link");
  const closeTrack = document.querySelector(".close-track");
  const trackInput = document.getElementById("order-id-input");
  const orderStatus = document.getElementById("order-status");

  trackOrderLink.addEventListener("click", () => {
    trackInput.value = "";
    orderStatus.textContent = "";
    trackModal.style.display = "flex";
  });

  closeTrack.addEventListener("click", () => {
    trackModal.style.display = "none";
  });

  document
    .getElementById("track-order-btn")
    .addEventListener("click", () => {
      const orderId = trackInput.value.trim();
      if (!orderId) {
        orderStatus.textContent = "❌ Please enter a valid Order ID.";
        orderStatus.style.color = "red";
        return;
      }
      const status = sampleOrders[orderId.toUpperCase()];
      if (status) {
        let color = "black";
        if (status === "Shipped") color = "blue";
        if (status === "Delivered") color = "green";
        orderStatus.textContent = `Status: ${status}`;
        orderStatus.style.color = color;
      } else {
        orderStatus.textContent = "❌ Order ID not found.";
        orderStatus.style.color = "red";
      }
    });

  window.addEventListener("click", (e) => {
    if (e.target === trackModal) trackModal.style.display = "none";
  });

  // ---------- DROPDOWN CART TOGGLE ----------
  const cartToggleBtns = document.querySelectorAll(".cart-button");
  cartToggleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      cartDropdown.forEach((dropdown) => dropdown.classList.toggle("active"));
    });
  });

  // ---------- LOGIN DROPDOWN ----------
  const loginBtn = document.querySelector(".login-button");
  const loginDropdown = document.querySelector(".login-dropdown-background");
  loginBtn.addEventListener("click", (e) => {
    loginDropdown.classList.toggle("active");
    e.stopPropagation();
  });
  window.addEventListener("click", () => loginDropdown.classList.remove("active"));

  // Added: Initialize backend load
  loadProducts();
});