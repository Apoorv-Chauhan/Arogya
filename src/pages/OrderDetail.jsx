import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Header from "../components/Header";
import { ChevronRight, CheckCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const STATUS_COLORS = {
  Pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  Processing: "bg-blue-100 text-blue-800 border-blue-200",
  Shipped: "bg-purple-100 text-purple-800 border-purple-200",
  Delivered: "bg-green-100 text-green-800 border-green-200",
  Cancelled: "bg-red-100 text-red-800 border-red-200",
};

const STEPS = ["Processing", "Shipped", "Delivered"];

const OrderDetail = () => {
  const { id } = useParams();
  const { token } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`/api/orders/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => { if (!r.ok) throw new Error("Order not found"); return r.json(); })
      .then(setOrder)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id, token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#eef0f3]" style={{ fontFamily: "'Open Sans', sans-serif" }}>
        <Header />
        <main className="max-w-375 mx-auto px-4 lg:px-8 py-10 animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3" />
          <div className="h-4 bg-gray-200 rounded w-1/2" />
          <div className="h-40 bg-gray-200 rounded" />
        </main>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-[#eef0f3]" style={{ fontFamily: "'Open Sans', sans-serif" }}>
        <Header />
        <main className="max-w-375 mx-auto px-4 lg:px-8 py-16 text-center">
          <p className="text-gray-600 mb-4">{error || "Order not found"}</p>
          <Link to="/orders" className="text-[#0e3b1f] font-medium hover:underline">Back to Orders</Link>
        </main>
      </div>
    );
  }

  const currentStep = STEPS.indexOf(order.status);
  const savings = order.items.reduce((s, i) => s + (i.priceOriginal - i.priceFrom) * i.quantity, 0);

  return (
    <div className="min-h-screen bg-[#eef0f3]" style={{ fontFamily: "'Open Sans', 'Helvetica Neue', Arial, sans-serif" }}>
      <Header />
      <main className="max-w-375 mx-auto px-4 lg:px-8 py-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-[13.5px] text-gray-600 mb-6 flex-wrap">
          <Link to="/" className="hover:text-[#0e3b1f] hover:underline">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
          <Link to="/orders" className="hover:text-[#0e3b1f] hover:underline">My Orders</Link>
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
          <span className="text-gray-900">#{order._id.slice(-8).toUpperCase()}</span>
        </nav>

        {/* Header row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-[22px] font-bold text-gray-900">Order #{order._id.slice(-8).toUpperCase()}</h1>
            <p className="text-[13.5px] text-gray-500 mt-0.5">
              Placed on {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>
          <span className={`self-start sm:self-auto text-[13px] font-semibold px-4 py-1.5 rounded-full border ${STATUS_COLORS[order.status] ?? "bg-gray-100 text-gray-700 border-gray-200"}`}>
            {order.status}
          </span>
        </div>

        {/* Tracker (only for non-cancelled) */}
        {order.status !== "Cancelled" && (
          <div className="bg-white rounded-md border border-gray-100 shadow-sm p-6 mb-5">
            <div className="flex items-center justify-between relative">
              <div className="absolute left-0 right-0 top-4 h-0.5 bg-gray-200 mx-8" />
              <div
                className="absolute left-0 top-4 h-0.5 bg-[#86c441] mx-8 transition-all"
                style={{ width: currentStep <= 0 ? "0%" : currentStep === 1 ? "50%" : "100%" }}
              />
              {STEPS.map((step, i) => (
                <div key={step} className="flex flex-col items-center z-10 flex-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                    i <= currentStep ? "bg-[#86c441] border-[#86c441]" : "bg-white border-gray-300"
                  }`}>
                    {i <= currentStep ? (
                      <CheckCircle className="w-4 h-4 text-white" strokeWidth={2.5} />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-gray-300" />
                    )}
                  </div>
                  <span className={`text-[12px] mt-2 font-medium ${i <= currentStep ? "text-[#0e3b1f]" : "text-gray-400"}`}>
                    {step}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-5">
          {/* Items */}
          <div className="flex-1 space-y-4">
            <div className="bg-white rounded-md border border-gray-100 shadow-sm p-6">
              <h2 className="text-[15px] font-bold text-gray-900 mb-4">Items Ordered</h2>
              <div className="space-y-4">
                {order.items.map((item, i) => (
                  <div key={i} className="flex items-center gap-4 pb-4 border-b border-gray-100 last:border-0 last:pb-0">
                    <img src={item.image} alt={item.name} className="w-16 h-16 object-contain bg-gray-50 rounded-md shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[14px] font-medium text-gray-800 line-clamp-2">{item.name}</p>
                      <p className="text-[12px] text-gray-500 mt-0.5">{item.category} · Qty: {item.quantity}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[14px] font-bold text-gray-900">₹{(item.priceFrom * item.quantity).toLocaleString("en-IN")}</p>
                      <p className="text-[12px] text-gray-400 line-through">₹{(item.priceOriginal * item.quantity).toLocaleString("en-IN")}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery address */}
            <div className="bg-white rounded-md border border-gray-100 shadow-sm p-6">
              <h2 className="text-[15px] font-bold text-gray-900 mb-3">Delivery Address</h2>
              <div className="text-[13.5px] text-gray-700 leading-relaxed">
                <p className="font-semibold text-gray-900">{order.address.name}</p>
                <p>{order.address.addressLine}</p>
                <p>{order.address.city}, {order.address.state} – {order.address.pincode}</p>
                <p className="mt-1 text-gray-500">{order.address.phone}</p>
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="lg:w-[280px] shrink-0">
            <div className="bg-white rounded-md border border-gray-100 shadow-sm p-6">
              <h2 className="text-[15px] font-bold text-gray-900 mb-4">Payment Summary</h2>
              <div className="space-y-2.5 text-[13.5px]">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{(order.total + savings).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-green-700 font-medium">
                  <span>Discount</span>
                  <span>- ₹{savings.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery</span>
                  <span className="text-green-700 font-medium">Free</span>
                </div>
                <div className="flex justify-between text-[15px] font-bold text-gray-900 pt-2.5 border-t border-gray-100">
                  <span>Total Paid</span>
                  <span>₹{order.total.toLocaleString("en-IN")}</span>
                </div>
              </div>
              {order.razorpayPaymentId && (
                <p className="mt-4 text-[11.5px] text-gray-400 font-mono break-all">
                  Payment ID: {order.razorpayPaymentId}
                </p>
              )}
            </div>

            <Link to="/orders" className="block text-center mt-4 text-[13.5px] text-[#0e3b1f] font-medium hover:underline">
              ← Back to My Orders
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default OrderDetail;
