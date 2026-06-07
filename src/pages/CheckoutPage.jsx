import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import { ChevronRight, ShoppingCart } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const loadRazorpay = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const EMPTY_ADDRESS = { name: "", phone: "", addressLine: "", city: "", state: "", pincode: "" };

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { cart, cartTotal, isLoggedIn } = { ...useCart(), ...{} };
  const { token, user, isLoggedIn: loggedIn, openAuthModal } = useAuth();
  const { cart: cartData, cartTotal: total } = useCart();

  const [address, setAddress] = useState(EMPTY_ADDRESS);
  const [paymentMethod, setPaymentMethod] = useState("razorpay");
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  const items = cartData?.items ?? [];

  useEffect(() => {
    if (!loggedIn) openAuthModal();
  }, [loggedIn]);

  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-[#eef0f3]" style={{ fontFamily: "'Open Sans', sans-serif" }}>
        <Header />
        <main className="max-w-375 mx-auto px-4 lg:px-8 py-20 flex flex-col items-center text-center">
          <ShoppingCart className="w-14 h-14 text-gray-300 mb-4" strokeWidth={1} />
          <p className="text-[15px] text-gray-600 mb-4">Please login to proceed to checkout</p>
          <button onClick={openAuthModal} className="px-8 py-3 bg-[#0e3b1f] text-white text-[14px] font-semibold rounded-sm">
            Login
          </button>
        </main>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#eef0f3]" style={{ fontFamily: "'Open Sans', sans-serif" }}>
        <Header />
        <main className="max-w-375 mx-auto px-4 lg:px-8 py-20 flex flex-col items-center text-center">
          <p className="text-[16px] text-gray-600 mb-4">Your cart is empty</p>
          <Link to="/" className="px-8 py-3 bg-[#0e3b1f] text-white text-[14px] font-semibold rounded-sm">
            Shop Now
          </Link>
        </main>
      </div>
    );
  }

  const handleChange = (e) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
    setError("");
  };

  const orderItems = () =>
    items.map((i) => ({
      productId: i.product._id,
      name: i.product.name,
      image: i.product.image,
      category: i.product.category,
      priceFrom: i.product.priceFrom,
      priceOriginal: i.product.priceOriginal,
      discount: i.product.discount,
      quantity: i.quantity,
    }));

  const validateAddress = () => {
    const { name, phone, addressLine, city, state, pincode } = address;
    if (!name || !phone || !addressLine || !city || !state || !pincode) {
      setError("Please fill all address fields");
      return false;
    }
    if (!/^\d{10}$/.test(phone)) {
      setError("Enter a valid 10-digit phone number");
      return false;
    }
    if (!/^\d{6}$/.test(pincode)) {
      setError("Enter a valid 6-digit pincode");
      return false;
    }
    return true;
  };

  const handlePay = async (e) => {
    e.preventDefault();
    if (!validateAddress()) return;

    setPaying(true);
    setError("");

    // COD flow — no Razorpay needed
    if (paymentMethod === "cod") {
      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ items: orderItems(), address, total, paymentMethod: "cod" }),
        });
        const order = await res.json();
        if (!res.ok) throw new Error(order.message);
        navigate(`/orders/${order._id}`);
      } catch (err) {
        setError("Order placement failed: " + err.message);
        setPaying(false);
      }
      return;
    }

    // Razorpay flow
    const loaded = await loadRazorpay();
    if (!loaded) {
      setError("Failed to load Razorpay. Check your internet connection.");
      setPaying(false);
      return;
    }

    try {
      const res = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ amount: total }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      const options = {
        key: data.key,
        amount: data.amount,
        currency: data.currency,
        name: "ArogyaPoint",
        description: "Order Payment",
        order_id: data.id,
        prefill: { name: address.name, contact: address.phone },
        theme: { color: "#0e3b1f" },
        handler: async (response) => {
          try {
            const orderRes = await fetch("/api/orders", {
              method: "POST",
              headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify({
                items: orderItems(),
                address,
                total,
                paymentMethod: "razorpay",
                razorpayPaymentId: response.razorpay_payment_id,
                razorpayOrderId: response.razorpay_order_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });
            const order = await orderRes.json();
            if (!orderRes.ok) throw new Error(order.message);
            navigate(`/orders/${order._id}`);
          } catch (err) {
            setError("Order placement failed: " + err.message);
            setPaying(false);
          }
        },
        modal: { ondismiss: () => setPaying(false) },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setError(err.message);
      setPaying(false);
    }
  };

  const savings = items.reduce(
    (s, i) => s + (i.product.priceOriginal - i.product.priceFrom) * i.quantity,
    0
  );

  return (
    <div className="min-h-screen bg-[#eef0f3]" style={{ fontFamily: "'Open Sans', 'Helvetica Neue', Arial, sans-serif" }}>
      <Header />
      <main className="max-w-375 mx-auto px-4 lg:px-8 py-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-[13.5px] text-gray-600 mb-6">
          <Link to="/" className="hover:text-[#0e3b1f] hover:underline">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
          <Link to="/cart" className="hover:text-[#0e3b1f] hover:underline">Cart</Link>
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
          <span className="text-gray-900">Checkout</span>
        </nav>

        <h1 className="text-[24px] font-bold text-gray-900 mb-6">Checkout</h1>

        <form onSubmit={handlePay}>
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Left column: address + payment method */}
            <div className="flex-1 space-y-4">
              <div className="bg-white rounded-md border border-gray-100 shadow-sm p-6">
                <h2 className="text-[16px] font-bold text-gray-900 mb-5">Delivery Address</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { name: "name", label: "Full Name", placeholder: "John Doe", full: false },
                    { name: "phone", label: "Phone Number", placeholder: "10-digit mobile number", full: false },
                    { name: "addressLine", label: "Address", placeholder: "House no., Street, Area", full: true },
                    { name: "city", label: "City", placeholder: "Mumbai", full: false },
                    { name: "state", label: "State", placeholder: "Maharashtra", full: false },
                    { name: "pincode", label: "Pincode", placeholder: "400001", full: false },
                  ].map(({ name, label, placeholder, full }) => (
                    <div key={name} className={full ? "sm:col-span-2" : ""}>
                      <label className="block text-[13px] font-medium text-gray-700 mb-1">{label}</label>
                      <input
                        type="text"
                        name={name}
                        value={address[name]}
                        onChange={handleChange}
                        placeholder={placeholder}
                        className="w-full px-3 py-2.5 border border-gray-300 rounded-sm text-[14px] focus:outline-none focus:border-[#0e3b1f]"
                      />
                    </div>
                  ))}
                </div>
                {error && (
                  <p className="mt-4 text-red-600 text-[13px] bg-red-50 border border-red-200 rounded-sm px-3 py-2">
                    {error}
                  </p>
                )}
              </div>

              {/* Payment method */}
              <div className="bg-white rounded-md border border-gray-100 shadow-sm p-6">
                <h2 className="text-[16px] font-bold text-gray-900 mb-4">Payment Method</h2>
                <div className="flex flex-col sm:flex-row gap-3">
                  <label className={`flex items-center gap-3 flex-1 border rounded-sm px-4 py-3 cursor-pointer transition-colors ${paymentMethod === "razorpay" ? "border-[#0e3b1f] bg-[#f0f7ec]" : "border-gray-200 hover:border-gray-300"}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="razorpay"
                      checked={paymentMethod === "razorpay"}
                      onChange={() => setPaymentMethod("razorpay")}
                      className="accent-[#0e3b1f]"
                    />
                    <div>
                      <p className="text-[14px] font-semibold text-gray-800">Pay Online</p>
                      <p className="text-[12px] text-gray-500">UPI · Cards · Net Banking</p>
                    </div>
                  </label>
                  <label className={`flex items-center gap-3 flex-1 border rounded-sm px-4 py-3 cursor-pointer transition-colors ${paymentMethod === "cod" ? "border-[#0e3b1f] bg-[#f0f7ec]" : "border-gray-200 hover:border-gray-300"}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === "cod"}
                      onChange={() => setPaymentMethod("cod")}
                      className="accent-[#0e3b1f]"
                    />
                    <div>
                      <p className="text-[14px] font-semibold text-gray-800">Cash on Delivery</p>
                      <p className="text-[12px] text-gray-500">Pay when your order arrives</p>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            {/* Order summary */}
            <div className="lg:w-[320px] shrink-0">
              <div className="bg-white rounded-md border border-gray-100 shadow-sm p-6 sticky top-6">
                <h2 className="text-[16px] font-bold text-gray-900 mb-4">Order Summary</h2>

                <div className="space-y-3 max-h-55 overflow-y-auto mb-4">
                  {items.map((i) => (
                    <div key={i.product._id} className="flex items-center gap-3">
                      <img src={i.product.image} alt={i.product.name} className="w-12 h-12 object-contain bg-gray-50 rounded-sm shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] text-gray-800 line-clamp-1">{i.product.name}</p>
                        <p className="text-[12px] text-gray-500">Qty: {i.quantity}</p>
                      </div>
                      <span className="text-[13px] font-semibold text-gray-900 shrink-0">
                        ₹{(i.product.priceFrom * i.quantity).toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-100 pt-4 space-y-2 text-[14px]">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>₹{(total + savings).toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-green-700 font-medium">
                    <span>Discount</span>
                    <span>- ₹{savings.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Delivery</span>
                    <span className="text-green-700 font-medium">Free</span>
                  </div>
                  <div className="flex justify-between text-[16px] font-bold text-gray-900 pt-2 border-t border-gray-100">
                    <span>Total</span>
                    <span>₹{total.toLocaleString("en-IN")}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={paying}
                  className="w-full mt-5 py-3 bg-[#0e3b1f] hover:bg-[#1a5c30] text-white text-[14px] font-bold rounded-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {paying
                    ? paymentMethod === "cod" ? "Placing Order..." : "Opening Payment..."
                    : paymentMethod === "cod"
                    ? `Place Order · ₹${total.toLocaleString("en-IN")} (COD)`
                    : `Pay ₹${total.toLocaleString("en-IN")} with Razorpay`}
                </button>

                <p className="text-center text-[11.5px] text-gray-400 mt-3">
                  {paymentMethod === "cod"
                    ? "Pay in cash when your order is delivered"
                    : "Secured by Razorpay · UPI · Cards · Net Banking"}
                </p>
              </div>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
};

export default CheckoutPage;
