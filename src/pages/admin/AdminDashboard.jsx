import React, { useState, useEffect } from "react";
import AdminLayout from "./AdminLayout";
import { Package, ShoppingBag, Users, IndianRupee } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const STATUS_COLORS = {
  Pending: "bg-yellow-100 text-yellow-800",
  Processing: "bg-blue-100 text-blue-800",
  Shipped: "bg-purple-100 text-purple-800",
  Delivered: "bg-green-100 text-green-800",
  Cancelled: "bg-red-100 text-red-800",
};

const StatCard = ({ icon, label, value, color }) => (
  <div className="bg-white rounded-md border border-gray-200 shadow-sm p-5 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-md flex items-center justify-center ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-[13px] text-gray-500">{label}</p>
      <p className="text-[22px] font-bold text-gray-900">{value}</p>
    </div>
  </div>
);

const AdminDashboard = () => {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <AdminLayout title="Dashboard">
      {loading && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-md border border-gray-200 h-24" />
          ))}
        </div>
      )}

      {stats && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard
              icon={<Package className="w-5 h-5 text-white" strokeWidth={2} />}
              label="Total Products"
              value={stats.productCount}
              color="bg-[#0e3b1f]"
            />
            <StatCard
              icon={<ShoppingBag className="w-5 h-5 text-white" strokeWidth={2} />}
              label="Total Orders"
              value={stats.orderCount}
              color="bg-blue-600"
            />
            <StatCard
              icon={<Users className="w-5 h-5 text-white" strokeWidth={2} />}
              label="Total Users"
              value={stats.userCount}
              color="bg-purple-600"
            />
            <StatCard
              icon={<IndianRupee className="w-5 h-5 text-white" strokeWidth={2} />}
              label="Revenue"
              value={`₹${stats.revenue.toLocaleString("en-IN")}`}
              color="bg-[#86c441]"
            />
          </div>

          <div className="bg-white rounded-md border border-gray-200 shadow-sm">
            <div className="px-5 py-4 border-b border-gray-100">
              <h2 className="text-[15px] font-bold text-gray-900">Recent Orders</h2>
            </div>
            {stats.recentOrders.length === 0 ? (
              <p className="px-5 py-8 text-[14px] text-gray-500 text-center">No orders yet</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-[13.5px]">
                  <thead className="bg-gray-50 text-gray-500 font-medium">
                    <tr>
                      {["Order ID", "Customer", "Date", "Items", "Total", "Status"].map((h) => (
                        <th key={h} className="text-left px-5 py-3">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {stats.recentOrders.map((order) => (
                      <tr key={order._id} className="hover:bg-gray-50">
                        <td className="px-5 py-3 font-mono text-gray-500">#{order._id.slice(-8).toUpperCase()}</td>
                        <td className="px-5 py-3">
                          <p className="font-medium text-gray-800">{order.user?.name ?? "—"}</p>
                          <p className="text-[12px] text-gray-400">{order.user?.email}</p>
                        </td>
                        <td className="px-5 py-3 text-gray-600">
                          {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </td>
                        <td className="px-5 py-3 text-gray-600">{order.items.length}</td>
                        <td className="px-5 py-3 font-semibold text-gray-900">₹{order.total.toLocaleString("en-IN")}</td>
                        <td className="px-5 py-3">
                          <span className={`text-[11.5px] font-semibold px-2.5 py-0.5 rounded-full ${STATUS_COLORS[order.status] ?? "bg-gray-100 text-gray-700"}`}>
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </AdminLayout>
  );
};

export default AdminDashboard;
