import React from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import { Trash2, Plus, Minus, ShoppingCart, ChevronRight } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const CartPage = () => {
  const { cart, loading, updateQuantity, removeFromCart, cartTotal } = useCart();
  const { isLoggedIn, openAuthModal } = useAuth();

  const items = cart?.items ?? [];
  const savings = items.reduce(
    (sum, i) => sum + (i.product?.priceOriginal - i.product?.priceFrom) * i.quantity,
    0
  );

  if (!isLoggedIn) {
    return (
      <div
        className="min-h-screen bg-[#eef0f3]"
        style={{ fontFamily: "'Open Sans', 'Helvetica Neue', Arial, sans-serif" }}
      >
        <Header />
        <main className="max-w-375 mx-auto px-4 lg:px-8 py-20 flex flex-col items-center text-center">
          <ShoppingCart className="w-16 h-16 text-gray-300 mb-5" strokeWidth={1} />
          <h2 className="text-[20px] font-bold text-gray-800 mb-2">Your cart is waiting</h2>
          <p className="text-[14.5px] text-gray-500 mb-6">Login to view and manage your cart</p>
          <button
            onClick={openAuthModal}
            className="px-8 py-3 bg-[#0e3b1f] text-white text-[14px] font-semibold rounded-sm hover:bg-[#1a5c30] transition-colors"
          >
            Login / Register
          </button>
        </main>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#eef0f3]"
      style={{ fontFamily: "'Open Sans', 'Helvetica Neue', Arial, sans-serif" }}
    >
      <Header />

      <main className="max-w-375 mx-auto px-4 lg:px-8 py-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-[13.5px] text-gray-600 mb-6">
          <Link to="/" className="hover:text-[#0e3b1f] hover:underline">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
          <span className="text-gray-900">Shopping Cart</span>
        </nav>

        <h1 className="text-[24px] font-bold text-gray-900 mb-6">
          Shopping Cart
          {items.length > 0 && (
            <span className="ml-2 text-[16px] font-normal text-gray-500">
              ({items.length} {items.length === 1 ? "item" : "items"})
            </span>
          )}
        </h1>

        {/* Loading */}
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-md border border-gray-100 p-5 flex gap-5 animate-pulse">
                <div className="w-24 h-24 bg-gray-200 rounded-md shrink-0" />
                <div className="flex-1 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-2/3" />
                  <div className="h-4 bg-gray-200 rounded w-1/3" />
                  <div className="h-4 bg-gray-200 rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty cart */}
        {!loading && items.length === 0 && (
          <div className="flex flex-col items-center py-20 text-center bg-white rounded-md border border-gray-100 shadow-sm">
            <ShoppingCart className="w-16 h-16 text-gray-200 mb-5" strokeWidth={1} />
            <p className="text-[16px] font-medium text-gray-700 mb-1">Your cart is empty</p>
            <p className="text-[14px] text-gray-500 mb-6">Browse our products and add something you love</p>
            <Link
              to="/"
              className="px-7 py-2.5 bg-[#0e3b1f] text-white text-[14px] font-semibold rounded-sm hover:bg-[#1a5c30] transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        )}

        {/* Cart items + summary */}
        {!loading && items.length > 0 && (
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Items list */}
            <div className="flex-1 space-y-4">
              {items.map((item) => {
                const p = item.product;
                if (!p) return null;
                return (
                  <div
                    key={p._id}
                    className="bg-white rounded-md border border-gray-100 shadow-sm p-5 flex gap-4 sm:gap-6"
                  >
                    {/* Image */}
                    <Link to={`/products/${p._id}`} className="shrink-0 w-24 h-24 sm:w-28 sm:h-28 bg-gray-50 rounded-md flex items-center justify-center overflow-hidden">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    </Link>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/products/${p._id}`}
                        className="text-[14.5px] font-medium text-gray-800 hover:text-[#0e3b1f] hover:underline line-clamp-2 leading-snug"
                      >
                        {p.name}
                      </Link>
                      <p className="text-[12px] text-gray-500 tracking-wider mt-1">{p.category}</p>

                      <div className="flex items-baseline gap-2 mt-2">
                        <span className="text-[15px] font-bold text-gray-900">
                          ₹{p.priceFrom.toLocaleString("en-IN")}
                        </span>
                        <span className="text-[13px] text-gray-400 line-through">
                          ₹{p.priceOriginal.toLocaleString("en-IN")}
                        </span>
                        <span className="text-[12px] font-semibold text-[#86c441]">
                          {p.discount}% off
                        </span>
                      </div>

                      {/* Quantity controls */}
                      <div className="flex items-center gap-3 mt-3">
                        <div className="flex items-center border border-gray-300 rounded-sm overflow-hidden">
                          <button
                            onClick={() => updateQuantity(p._id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <Minus className="w-3.5 h-3.5" strokeWidth={2.5} />
                          </button>
                          <span className="w-10 h-8 flex items-center justify-center text-[14px] font-semibold border-x border-gray-300">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(p._id, item.quantity + 1)}
                            className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100"
                          >
                            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(p._id)}
                          className="flex items-center gap-1.5 text-[13px] text-red-500 hover:text-red-700 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
                          Remove
                        </button>
                      </div>
                    </div>

                    {/* Line total */}
                    <div className="shrink-0 text-right">
                      <p className="text-[15px] font-bold text-gray-900">
                        ₹{(p.priceFrom * item.quantity).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                );
              })}

              <Link
                to="/"
                className="inline-block text-[13.5px] text-[#0e3b1f] font-medium hover:underline mt-1"
              >
                ← Continue Shopping
              </Link>
            </div>

            {/* Order summary */}
            <div className="lg:w-[320px] shrink-0">
              <div className="bg-white rounded-md border border-gray-100 shadow-sm p-6 sticky top-6">
                <h2 className="text-[16px] font-bold text-gray-900 mb-5">Order Summary</h2>

                <div className="space-y-3 text-[14px]">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal ({items.length} items)</span>
                    <span>₹{(cartTotal + savings).toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-green-700 font-medium">
                    <span>Discount</span>
                    <span>- ₹{savings.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Delivery</span>
                    <span className="text-green-700 font-medium">Free</span>
                  </div>
                </div>

                <div className="border-t border-gray-200 mt-4 pt-4 flex justify-between text-[16px] font-bold text-gray-900">
                  <span>Total</span>
                  <span>₹{cartTotal.toLocaleString("en-IN")}</span>
                </div>

                {savings > 0 && (
                  <p className="mt-2 text-[13px] text-green-700 bg-green-50 rounded-sm px-3 py-2 text-center font-medium">
                    You save ₹{savings.toLocaleString("en-IN")} on this order!
                  </p>
                )}

                <Link
                  to="/checkout"
                  className="block w-full mt-5 py-3 bg-[#86c441] hover:bg-[#73a838] text-white text-[14px] font-bold rounded-sm transition-colors text-center"
                >
                  Proceed to Checkout
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default CartPage;
