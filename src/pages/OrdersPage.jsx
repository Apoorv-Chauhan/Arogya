import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import { ChevronRight, Package } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const STATUS_COLORS = {
  Pending: "bg-yellow-100 text-yellow-800",
  Processing: "bg-blue-100 text-blue-800",
  Shipped: "bg-purple-100 text-purple-800",
  Delivered: "bg-green-100 text-green-800",
  Cancelled: "bg-red-100 text-red-800",
};

const OrdersPage = () => {
  const { token, isLoggedIn, openAuthModal } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn) { openAuthModal(); return; }
    fetch("/api/orders", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then(setOrders)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [isLoggedIn, token]);

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#eef0f3]" style={{ fontFamily: "'Open Sans', sans-serif" }}>
        <Header />
        <main className="max-w-375 mx-auto px-4 lg:px-8 py-20 text-center">
          <p className="text-gray-600 mb-4">Please login to view your orders</p>
          <button onClick={openAuthModal} className="px-8 py-3 bg-[#0e3b1f] text-white text-[14px] font-semibold rounded-sm">
            Login
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#eef0f3]" style={{ fontFamily: "'Open Sans', 'Helvetica Neue', Arial, sans-serif" }}>
      <Header />
      <main className="max-w-375 mx-auto px-4 lg:px-8 py-6">
        <nav className="flex items-center gap-1.5 text-[13.5px] text-gray-600 mb-6">
          <Link to="/" className="hover:text-[#0e3b1f] hover:underline">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
          <span className="text-gray-900">My Orders</span>
        </nav>

        <h1 className="text-[24px] font-bold text-gray-900 mb-6">My Orders</h1>

        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-md border border-gray-100 p-5 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-3" />
                <div className="h-3 bg-gray-200 rounded w-1/3" />
              </div>
            ))}
          </div>
        )}

        {!loading && orders.length === 0 && (
          <div className="bg-white rounded-md border border-gray-100 shadow-sm py-20 flex flex-col items-center text-center">
            <Package className="w-14 h-14 text-gray-200 mb-4" strokeWidth={1} />
            <p className="text-[15px] font-medium text-gray-700 mb-1">No orders yet</p>
            <p className="text-[13.5px] text-gray-500 mb-5">Start shopping to see your orders here</p>
            <Link to="/" className="px-7 py-2.5 bg-[#0e3b1f] text-white text-[14px] font-semibold rounded-sm hover:bg-[#1a5c30] transition-colors">
              Browse Products
            </Link>
          </div>
        )}

        {!loading && orders.length > 0 && (
          <div className="space-y-4">
            {orders.map((order) => (
              <Link
                key={order._id}
                to={`/orders/${order._id}`}
                className="block bg-white rounded-md border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-[13px] font-mono text-gray-500">
                        #{order._id.slice(-8).toUpperCase()}
                      </span>
                      <span className={`text-[11.5px] font-semibold px-2.5 py-0.5 rounded-full ${STATUS_COLORS[order.status] ?? "bg-gray-100 text-gray-700"}`}>
                        {order.status}
                      </span>
                    </div>
                    <p className="text-[13.5px] text-gray-600">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      {" · "}
                      {order.items.length} {order.items.length === 1 ? "item" : "items"}
                    </p>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="flex -space-x-3">
                      {order.items.slice(0, 3).map((item, i) => (
                        <img
                          key={i}
                          src={item.image}
                          alt={item.name}
                          className="w-10 h-10 rounded-md object-contain bg-gray-50 border border-gray-200"
                        />
                      ))}
                      {order.items.length > 3 && (
                        <div className="w-10 h-10 rounded-md bg-gray-100 border border-gray-200 flex items-center justify-center text-[11px] text-gray-500 font-medium">
                          +{order.items.length - 3}
                        </div>
                      )}
                    </div>
                    <span className="text-[16px] font-bold text-gray-900">
                      ₹{order.total.toLocaleString("en-IN")}
                    </span>
                    <ChevronRight className="w-4 h-4 text-gray-400" strokeWidth={2} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default OrdersPage;
