import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { token } = useAuth();
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(false);

  const authHeaders = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };

  useEffect(() => {
    if (!token) {
      setCart({ items: [] });
      return;
    }
    setLoading(true);
    fetch("/api/cart", { headers: authHeaders })
      .then((r) => r.json())
      .then((data) => setCart(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [token]);

  const addToCart = async (productId, quantity = 1) => {
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ productId, quantity }),
      });
      const data = await res.json();
      if (!res.ok) return { error: data.message };
      setCart(data);
      return {};
    } catch (err) {
      return { error: err.message };
    }
  };

  const updateQuantity = async (productId, quantity) => {
    try {
      const res = await fetch(`/api/cart/${productId}`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({ quantity }),
      });
      const data = await res.json();
      setCart(data);
    } catch (err) {
      console.error(err);
    }
  };

  const removeFromCart = async (productId) => {
    try {
      const res = await fetch(`/api/cart/${productId}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      const data = await res.json();
      setCart(data);
    } catch (err) {
      console.error(err);
    }
  };

  const itemCount = cart.items?.reduce((sum, i) => sum + i.quantity, 0) ?? 0;

  const cartTotal = cart.items?.reduce(
    (sum, i) => sum + (i.product?.priceFrom ?? 0) * i.quantity,
    0
  ) ?? 0;

  return (
    <CartContext.Provider
      value={{ cart, loading, addToCart, updateQuantity, removeFromCart, itemCount, cartTotal }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
