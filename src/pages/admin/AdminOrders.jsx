import React, { useState, useEffect, useCallback } from "react";
import AdminLayout from "./AdminLayout";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const STATUSES = ["", "Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

const STATUS_COLORS = {
  Pending: "bg-yellow-100 text-yellow-800",
  Processing: "bg-blue-100 text-blue-800",
  Shipped: "bg-purple-100 text-purple-800",
  Delivered: "bg-green-100 text-green-800",
  Cancelled: "bg-red-100 text-red-800",
};

const AdminOrders = () => {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const authH = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

  const loadOrders = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 15, ...(statusFilter && { status: statusFilter }) });
    fetch(`/api/admin/orders?${params}`, { headers: authH })
      .then((r) => r.json())
      .then((d) => { setOrders(d.orders); setTotal(d.total); setTotalPages(d.totalPages); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page, statusFilter, token]);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  const updateStatus = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    const res = await fetch(`/api/admin/orders/${orderId}/status`, {
      method: "PUT",
      headers: authH,
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) {
      const updated = await res.json();
      setOrders((prev) => prev.map((o) => (o._id === orderId ? updated : o)));
    }
    setUpdatingId(null);
  };

  return (
    <AdminLayout title="Orders">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2">
          <label className="text-[13px] text-gray-600 font-medium">Status:</label>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-gray-200 rounded-md text-[13.5px] bg-white focus:outline-none focus:border-[#0e3b1f]"
          >
            <option value="">All</option>
            {STATUSES.filter(Boolean).map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <p className="text-[13px] text-gray-500">{total} orders</p>
      </div>

      <div className="bg-white rounded-md border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 space-y-3 animate-pulse">
              {[1,2,3,4,5].map(i => <div key={i} className="h-10 bg-gray-100 rounded" />)}
            </div>
          ) : orders.length === 0 ? (
            <p className="p-8 text-[14px] text-gray-500 text-center">No orders found</p>
          ) : (
            <table className="w-full text-[13.5px]">
              <thead className="bg-gray-50 text-gray-500 font-medium">
                <tr>
                  {["Order ID", "Customer", "Date", "Items", "Total", "Status", "Actions"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-gray-500 whitespace-nowrap">
                      #{order._id.slice(-8).toUpperCase()}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-800">{order.user?.name ?? "—"}</p>
                      <p className="text-[12px] text-gray-400">{order.user?.email}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{order.items.length}</td>
                    <td className="px-4 py-3 font-semibold text-gray-900 whitespace-nowrap">
                      ₹{order.total.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={order.status}
                        onChange={(e) => updateStatus(order._id, e.target.value)}
                        disabled={updatingId === order._id}
                        className={`text-[12px] font-semibold px-2.5 py-1 rounded-full border-0 cursor-pointer focus:outline-none ${STATUS_COLORS[order.status] ?? "bg-gray-100 text-gray-700"}`}
                      >
                        {STATUSES.filter(Boolean).map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/orders/${order._id}`}
                        target="_blank"
                        className="text-[12.5px] text-blue-600 hover:underline font-medium"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-5">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
            <button key={n} onClick={() => setPage(n)}
              className={`w-9 h-9 rounded-md text-[13px] font-medium ${n === page ? "bg-[#0e3b1f] text-white" : "bg-white border border-gray-200 text-gray-700 hover:border-[#0e3b1f]"}`}>
              {n}
            </button>
          ))}
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminOrders;
