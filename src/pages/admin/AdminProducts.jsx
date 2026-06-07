import React, { useState, useEffect, useCallback } from "react";
import AdminLayout from "./AdminLayout";
import { Plus, Pencil, Trash2, X, Search } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const EMPTY_FORM = {
  name: "", category: "", image: "", priceFrom: "", priceOriginal: "",
  rating: 4, reviews: 0, discount: 0, inStock: true, sale: false,
};

const CATEGORIES = ["TEA", "GREEN TEA", "HERBAL TEA", "COFFEE", "ORGANIC BEVERAGES", "SWEETS & SAVOURIES"];

const calcDiscount = (from, original) => {
  if (!from || !original || original <= 0) return 0;
  return Math.max(0, Math.round((1 - from / original) * 100));
};

const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 overflow-y-auto py-8 px-4"
    onClick={(e) => e.target === e.currentTarget && onClose()}>
    <div className="bg-white rounded-lg shadow-xl w-full max-w-lg relative">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <h3 className="text-[16px] font-bold text-gray-900">{title}</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X className="w-5 h-5" /></button>
      </div>
      <div className="p-6">{children}</div>
    </div>
  </div>
);

const AdminProducts = () => {
  const { token } = useAuth();
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'add' | 'edit' | 'delete'
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const authH = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

  const loadProducts = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 15, search });
    fetch(`/api/admin/products?${params}`, { headers: authH })
      .then((r) => r.json())
      .then((d) => { setProducts(d.products); setTotal(d.total); setTotalPages(d.totalPages); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page, search, token]);

  useEffect(() => { loadProducts(); }, [loadProducts]);

  const openAdd = () => { setForm(EMPTY_FORM); setFormError(""); setModal("add"); };
  const openEdit = (p) => { setSelected(p); setForm({ name: p.name, category: p.category, image: p.image, priceFrom: p.priceFrom, priceOriginal: p.priceOriginal, rating: p.rating, reviews: p.reviews, discount: p.discount, inStock: p.inStock, sale: p.sale }); setFormError(""); setModal("edit"); };
  const openDelete = (p) => { setSelected(p); setModal("delete"); };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === "checkbox" ? checked : value;
    setForm((f) => {
      const updated = { ...f, [name]: val };
      if (name === "priceFrom" || name === "priceOriginal") {
        updated.discount = calcDiscount(Number(updated.priceFrom), Number(updated.priceOriginal));
      }
      return updated;
    });
    setFormError("");
  };

  const handleSave = async () => {
    if (!form.name || !form.category || !form.image || !form.priceFrom || !form.priceOriginal) {
      setFormError("Name, category, image, and prices are required");
      return;
    }
    setSaving(true);
    const body = { ...form, priceFrom: Number(form.priceFrom), priceOriginal: Number(form.priceOriginal), rating: Number(form.rating), reviews: Number(form.reviews), discount: Number(form.discount) };
    const isEdit = modal === "edit";
    const res = await fetch(isEdit ? `/api/admin/products/${selected._id}` : "/api/admin/products", {
      method: isEdit ? "PUT" : "POST",
      headers: authH,
      body: JSON.stringify(body),
    });
    if (res.ok) { setModal(null); loadProducts(); }
    else { const d = await res.json(); setFormError(d.message); }
    setSaving(false);
  };

  const handleDelete = async () => {
    await fetch(`/api/admin/products/${selected._id}`, { method: "DELETE", headers: authH });
    setModal(null);
    loadProducts();
  };

  return (
    <AdminLayout title="Products">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-md px-3 h-10 w-full sm:w-72">
          <Search className="w-4 h-4 text-gray-400 shrink-0" strokeWidth={2} />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search products..."
            className="flex-1 text-[14px] focus:outline-none"
          />
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 h-10 bg-[#0e3b1f] text-white text-[14px] font-semibold rounded-md hover:bg-[#1a5c30] transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" strokeWidth={2.5} /> Add Product
        </button>
      </div>

      <p className="text-[13px] text-gray-500 mb-3">{total} products</p>

      {/* Table */}
      <div className="bg-white rounded-md border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 space-y-3 animate-pulse">
              {[1,2,3,4,5].map(i => <div key={i} className="h-10 bg-gray-100 rounded" />)}
            </div>
          ) : products.length === 0 ? (
            <p className="p-8 text-[14px] text-gray-500 text-center">No products found</p>
          ) : (
            <table className="w-full text-[13.5px]">
              <thead className="bg-gray-50 text-gray-500 font-medium">
                <tr>
                  {["", "Name", "Category", "Price", "Stock", "Rating", "Actions"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <img src={p.image} alt={p.name} className="w-10 h-10 object-contain bg-gray-50 rounded-sm" />
                    </td>
                    <td className="px-4 py-3 max-w-[220px]">
                      <p className="font-medium text-gray-800 line-clamp-2">{p.name}</p>
                      {p.sale && <span className="text-[11px] text-blue-600 font-medium">Sale</span>}
                    </td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{p.category}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="font-semibold text-gray-900">₹{p.priceFrom.toLocaleString("en-IN")}</span>
                      <span className="text-gray-400 line-through ml-1.5">₹{p.priceOriginal.toLocaleString("en-IN")}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-[11.5px] font-semibold px-2 py-0.5 rounded-full ${p.inStock ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                        {p.inStock ? "In Stock" : "Out of Stock"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{p.rating}/5</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(p)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"><Pencil className="w-4 h-4" strokeWidth={2} /></button>
                        <button onClick={() => openDelete(p)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-md transition-colors"><Trash2 className="w-4 h-4" strokeWidth={2} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Pagination */}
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

      {/* Add / Edit Modal */}
      {(modal === "add" || modal === "edit") && (
        <Modal title={modal === "add" ? "Add Product" : "Edit Product"} onClose={() => setModal(null)}>
          <div className="space-y-3">
            {[
              { name: "name", label: "Product Name", type: "text", placeholder: "Organic Green Tea" },
              { name: "image", label: "Image URL", type: "text", placeholder: "https://..." },
            ].map(({ name, label, type, placeholder }) => (
              <div key={name}>
                <label className="block text-[12.5px] font-medium text-gray-700 mb-1">{label}</label>
                <input type={type} name={name} value={form[name]} onChange={handleChange} placeholder={placeholder}
                  className="w-full px-3 py-2 border border-gray-300 rounded-sm text-[13.5px] focus:outline-none focus:border-[#0e3b1f]" />
              </div>
            ))}

            <div>
              <label className="block text-[12.5px] font-medium text-gray-700 mb-1">Category</label>
              <select name="category" value={form.category} onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-sm text-[13.5px] focus:outline-none focus:border-[#0e3b1f] bg-white">
                <option value="">Select category</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { name: "priceFrom", label: "Selling Price (₹)" },
                { name: "priceOriginal", label: "Original Price (₹)" },
                { name: "rating", label: "Rating (1-5)" },
                { name: "reviews", label: "Review Count" },
              ].map(({ name, label }) => (
                <div key={name}>
                  <label className="block text-[12.5px] font-medium text-gray-700 mb-1">{label}</label>
                  <input type="number" name={name} value={form[name]} onChange={handleChange} min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-sm text-[13.5px] focus:outline-none focus:border-[#0e3b1f]" />
                </div>
              ))}
            </div>

            {form.priceFrom && form.priceOriginal && (
              <p className="text-[12.5px] text-[#86c441] font-medium">Discount: {form.discount}% off</p>
            )}

            <div className="flex items-center gap-6 pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="inStock" checked={form.inStock} onChange={handleChange} className="accent-[#0e3b1f] w-4 h-4" />
                <span className="text-[13.5px] text-gray-700">In Stock</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="sale" checked={form.sale} onChange={handleChange} className="accent-[#0e3b1f] w-4 h-4" />
                <span className="text-[13.5px] text-gray-700">Sale Badge</span>
              </label>
            </div>

            {formError && <p className="text-red-600 text-[13px] bg-red-50 border border-red-200 rounded-sm px-3 py-2">{formError}</p>}

            <div className="flex gap-3 pt-2">
              <button onClick={() => setModal(null)} className="flex-1 py-2.5 border border-gray-300 rounded-sm text-[14px] text-gray-700 hover:bg-gray-50">Cancel</button>
              <button onClick={handleSave} disabled={saving}
                className="flex-1 py-2.5 bg-[#0e3b1f] text-white rounded-sm text-[14px] font-semibold hover:bg-[#1a5c30] disabled:opacity-60">
                {saving ? "Saving..." : modal === "add" ? "Add Product" : "Save Changes"}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Modal */}
      {modal === "delete" && selected && (
        <Modal title="Delete Product" onClose={() => setModal(null)}>
          <p className="text-[14px] text-gray-700 mb-5">
            Are you sure you want to delete <span className="font-semibold">"{selected.name}"</span>? This cannot be undone.
          </p>
          <div className="flex gap-3">
            <button onClick={() => setModal(null)} className="flex-1 py-2.5 border border-gray-300 rounded-sm text-[14px] text-gray-700 hover:bg-gray-50">Cancel</button>
            <button onClick={handleDelete} className="flex-1 py-2.5 bg-red-600 text-white rounded-sm text-[14px] font-semibold hover:bg-red-700">Delete</button>
          </div>
        </Modal>
      )}
    </AdminLayout>
  );
};

export default AdminProducts;
