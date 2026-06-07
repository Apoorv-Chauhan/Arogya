import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import Header from "../components/Header";
import FilterSidebar from "../components/FilterSidebar";
import ProductCard from "../components/ProductCard";
import { ChevronRight, ChevronDown, X } from "lucide-react";

const LIMIT = 12;

const SORT_OPTIONS = [
  { label: "Relevance", value: "relevance" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
  { label: "Newest", value: "newest" },
  { label: "Top Rated", value: "top_rated" },
];

const EMPTY_FILTERS = {
  minPrice: "",
  maxPrice: "",
  ratings: [],
  discounts: [],
  inStock: [],
};

const TeaProduct = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") ?? "";

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("relevance");
  const [sortOpen, setSortOpen] = useState(false);
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  // Reset to page 1 whenever search term changes
  useEffect(() => {
    setPage(1);
  }, [search]);

  useEffect(() => {
    let cancelled = false;

    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        params.set("page", page);
        params.set("limit", LIMIT);
        params.set("sort", sortBy);
        if (search) params.set("search", search);
        if (filters.minPrice) params.set("minPrice", filters.minPrice);
        if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
        if (filters.ratings.length)
          params.set("rating", Math.min(...filters.ratings));
        if (filters.discounts.length)
          params.set("discount", Math.min(...filters.discounts));
        if (filters.inStock.length === 1)
          params.set("inStock", filters.inStock[0] === "in" ? "true" : "false");

        const res = await fetch(`/api/products?${params}`);
        if (!res.ok) throw new Error("Failed to fetch products");
        const data = await res.json();

        if (!cancelled) {
          setProducts(data.products);
          setTotal(data.total);
          setTotalPages(data.totalPages);
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [filters, sortBy, page, search]);

  const clearSearch = () => setSearchParams({});

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPage(1);
  };

  const handleSortChange = (value) => {
    setSortBy(value);
    setSortOpen(false);
    setPage(1);
  };

  const sortLabel = SORT_OPTIONS.find((o) => o.value === sortBy)?.label ?? "Relevance";
  const start = total === 0 ? 0 : (page - 1) * LIMIT + 1;
  const end = Math.min(page * LIMIT, total);

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div
      className="min-h-screen bg-[#eef0f3]"
      style={{ fontFamily: "'Open Sans', 'Helvetica Neue', Arial, sans-serif" }}
    >
      <Header />

      <main className="max-w-375 mx-auto px-4 lg:px-8 py-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-[13.5px] text-gray-600 mb-5">
          <a href="/" className="hover:text-[#0e3b1f] hover:underline">Home</a>
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
          <span className="hover:text-[#0e3b1f]">Beverage Products</span>
        </nav>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <div className="lg:w-[280px] shrink-0">
            <FilterSidebar filters={filters} onFilterChange={handleFilterChange} />
          </div>

          {/* Products section */}
          <div className="flex-1 min-w-0">
            <div className="mb-5">
              {search ? (
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-[22px] font-bold text-gray-900">
                    Results for <span className="text-[#0e3b1f]">"{search}"</span>
                  </h1>
                  <button
                    onClick={clearSearch}
                    className="flex items-center gap-1 text-[13px] text-gray-500 hover:text-red-600 bg-gray-100 hover:bg-red-50 px-3 py-1 rounded-full transition-colors"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={2.5} />
                    Clear search
                  </button>
                </div>
              ) : (
                <>
                  <h1 className="text-[26px] font-bold text-gray-900 mb-2">Tea Product</h1>
                  <p className="text-[14.5px] text-gray-700 leading-relaxed max-w-250">
                    Hot beverages are the perfect way to warm up during beginning of the day and
                    winter season. Check out our collection of different types of tea, coffee and
                    other health drinks that boosts your immune system and sooth your Mind and Body.
                  </p>
                </>
              )}
            </div>

            {/* Showing + Sort */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <p className="text-[14.5px] text-gray-700">
                {loading
                  ? "Loading products..."
                  : total === 0
                  ? "No products found"
                  : `Showing ${start} - ${end} of ${total} Products`}
              </p>

              <div className="relative">
                <button
                  onClick={() => setSortOpen(!sortOpen)}
                  className="flex items-center justify-between gap-6 bg-white border border-gray-300 rounded-sm px-4 py-2.5 min-w-[260px] text-[14px] text-gray-800 hover:border-gray-400 transition-colors"
                >
                  <span>
                    <span className="text-gray-500">Sort By: </span>
                    <span className="font-medium">{sortLabel}</span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-500 transition-transform ${sortOpen ? "rotate-180" : ""}`}
                    strokeWidth={2.5}
                  />
                </button>
                {sortOpen && (
                  <div className="absolute right-0 top-full mt-1 w-full bg-white border border-gray-200 rounded-sm shadow-lg z-20">
                    {SORT_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => handleSortChange(opt.value)}
                        className={`w-full text-left px-4 py-2.5 text-[14px] hover:bg-gray-50 ${
                          sortBy === opt.value
                            ? "bg-gray-50 font-medium text-[#0e3b1f]"
                            : "text-gray-700"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Error state */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-md px-5 py-4 mb-5 text-[14px]">
                {error} — make sure the backend is running on port 5000.
              </div>
            )}

            {/* Loading skeleton */}
            {loading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {Array.from({ length: LIMIT }).map((_, i) => (
                  <div key={i} className="bg-white rounded-md border border-gray-100 shadow-sm overflow-hidden animate-pulse">
                    <div className="h-57.5 bg-gray-200" />
                    <div className="px-5 py-4 space-y-3">
                      <div className="h-4 bg-gray-200 rounded w-full" />
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-3 bg-gray-200 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Product grid */}
            {!loading && !error && products.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {products.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
            )}

            {/* Empty state */}
            {!loading && !error && products.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                <p className="text-[16px] font-medium mb-1">
                  {search ? `No products found for "${search}"` : "No products match your filters"}
                </p>
                {search ? (
                  <button onClick={clearSearch} className="mt-3 text-[14px] text-[#1a73e8] hover:underline">
                    Clear search
                  </button>
                ) : (
                  <button onClick={() => handleFilterChange(EMPTY_FILTERS)} className="mt-3 text-[14px] text-[#1a73e8] hover:underline">
                    Clear all filters
                  </button>
                )}
              </div>
            )}

            {/* Pagination */}
            {!loading && totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10 mb-4">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 h-9 rounded-sm text-[14px] font-medium bg-white text-gray-700 border border-gray-300 hover:border-[#0e3b1f] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Prev
                </button>
                {pageNumbers.map((n) => (
                  <button
                    key={n}
                    onClick={() => setPage(n)}
                    className={`w-9 h-9 rounded-sm text-[14px] font-medium transition-colors ${
                      n === page
                        ? "bg-[#0e3b1f] text-white"
                        : "bg-white text-gray-700 border border-gray-300 hover:border-[#0e3b1f]"
                    }`}
                  >
                    {n}
                  </button>
                ))}
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-3 h-9 rounded-sm text-[14px] font-medium bg-white text-gray-700 border border-gray-300 hover:border-[#0e3b1f] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#0e3b1f] text-white mt-10">
        <div className="max-w-375 mx-auto px-4 lg:px-8 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <h4 className="text-[16px] font-semibold mb-4 text-[#86c441]">ArogyaPoint</h4>
            <p className="text-[13.5px] text-gray-200 leading-relaxed">
              Your trusted source for organic, healthy and authentic ayurvedic products.
            </p>
          </div>
          <div>
            <h4 className="text-[15px] font-semibold mb-4">Customer Service</h4>
            <ul className="space-y-2 text-[13.5px] text-gray-200">
              <li><a href="#" className="hover:text-[#86c441]">Contact Us</a></li>
              <li><a href="#" className="hover:text-[#86c441]">Shipping Policy</a></li>
              <li><a href="#" className="hover:text-[#86c441]">Returns</a></li>
              <li><a href="#" className="hover:text-[#86c441]">FAQ</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-[15px] font-semibold mb-4">Information</h4>
            <ul className="space-y-2 text-[13.5px] text-gray-200">
              <li><a href="#" className="hover:text-[#86c441]">About Us</a></li>
              <li><a href="#" className="hover:text-[#86c441]">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-[#86c441]">Terms of Service</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-[15px] font-semibold mb-4">Newsletter</h4>
            <p className="text-[13.5px] text-gray-200 mb-3">Get the latest offers and updates.</p>
            <div className="flex">
              <input
                type="email"
                placeholder="Your email"
                className="flex-1 px-3 py-2 text-gray-800 text-[13px] rounded-l-sm focus:outline-none"
              />
              <button className="bg-[#86c441] hover:bg-[#73a838] px-4 text-[13px] font-medium rounded-r-sm transition-colors">
                Subscribe
              </button>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-[12.5px] text-gray-300">
          © 2025 ArogyaPoint. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default TeaProduct;
