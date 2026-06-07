import React, { useState } from "react";
import { ChevronUp, ChevronDown, Star } from "lucide-react";

const Section = ({ title, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-t border-gray-200 first:border-t-0">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-5 text-left"
      >
        <span className="text-[15px] font-semibold text-gray-800 tracking-wide">
          {title}
        </span>
        {open ? (
          <ChevronUp className="w-4 h-4 text-gray-500" strokeWidth={2.5} />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-500" strokeWidth={2.5} />
        )}
      </button>
      {open && <div className="pb-5">{children}</div>}
    </div>
  );
};

const StarRow = ({ count }) => (
  <div className="flex items-center gap-1">
    {Array.from({ length: count }).map((_, i) => (
      <Star key={i} className="w-4 h-4 fill-[#f6a623] text-[#f6a623]" strokeWidth={0} />
    ))}
    <span className="ml-1 text-[13px] text-gray-700">& Up</span>
  </div>
);

const FilterSidebar = ({ filters, onFilterChange }) => {
  const toggleRating = (n) => {
    const ratings = filters.ratings.includes(n)
      ? filters.ratings.filter((r) => r !== n)
      : [...filters.ratings, n];
    onFilterChange({ ...filters, ratings });
  };

  const toggleDiscount = (d) => {
    const discounts = filters.discounts.includes(d)
      ? filters.discounts.filter((x) => x !== d)
      : [...filters.discounts, d];
    onFilterChange({ ...filters, discounts });
  };

  const toggleInStock = (val) => {
    const inStock = filters.inStock.includes(val)
      ? filters.inStock.filter((x) => x !== val)
      : [...filters.inStock, val];
    onFilterChange({ ...filters, inStock });
  };

  const handleMinPrice = (e) => {
    onFilterChange({ ...filters, minPrice: e.target.value.replace(/\D/g, "") });
  };

  const handleMaxPrice = (e) => {
    onFilterChange({ ...filters, maxPrice: e.target.value.replace(/\D/g, "") });
  };

  const clearFilters = () => {
    onFilterChange({ minPrice: "", maxPrice: "", ratings: [], discounts: [], inStock: [] });
  };

  return (
    <aside className="w-full bg-white rounded-md px-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between py-4">
        <h3 className="text-[15px] font-bold tracking-wider text-gray-900">FILTERS</h3>
        <button onClick={clearFilters} className="text-[13px] text-[#1a73e8] hover:underline">
          Clear Filter
        </button>
      </div>

      <Section title="Price">
        <div className="px-1">
          <div className="relative h-1 bg-gray-200 rounded-full my-4">
            <div className="absolute h-1 bg-[#1a73e8] rounded-full" style={{ left: "0%", right: "15%" }} />
            <div className="absolute w-4 h-4 bg-white border-2 border-[#1a73e8] rounded-full -top-1.5" style={{ left: "-4px" }} />
            <div className="absolute w-4 h-4 bg-white border-2 border-[#1a73e8] rounded-full -top-1.5" style={{ right: "calc(15% - 8px)" }} />
          </div>
          <div className="flex items-center gap-3 mt-6">
            <div className="flex-1">
              <input
                type="text"
                value={filters.minPrice ? `₹${filters.minPrice}` : ""}
                onChange={handleMinPrice}
                placeholder="&#8377; Min"
                className="w-full px-3 py-2 border border-gray-300 rounded-sm text-[14px] text-gray-700 focus:outline-none focus:border-[#1a73e8]"
              />
            </div>
            <span className="text-[13px] text-gray-500">to</span>
            <div className="flex-1">
              <input
                type="text"
                value={filters.maxPrice ? `₹${filters.maxPrice}` : ""}
                onChange={handleMaxPrice}
                placeholder="&#8377; Max"
                className="w-full px-3 py-2 border border-gray-300 rounded-sm text-[14px] text-gray-700 focus:outline-none focus:border-[#1a73e8]"
              />
            </div>
          </div>
        </div>
      </Section>

      <Section title="Rating">
        <div className="space-y-1">
          {[4, 3, 2, 1].map((n) => (
            <label key={n} className="flex items-center gap-3 py-1 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.ratings.includes(n)}
                onChange={() => toggleRating(n)}
                className="w-4.5 h-4.5 border-2 border-gray-300 rounded-sm cursor-pointer accent-[#0e3b1f]"
              />
              <StarRow count={n} />
            </label>
          ))}
        </div>
      </Section>

      <Section title="Discount">
        <div className="space-y-0.5">
          {[10, 20, 30, 40, 50, 60].map((d) => (
            <label key={d} className="flex items-center gap-3 py-1.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={filters.discounts.includes(d)}
                onChange={() => toggleDiscount(d)}
                className="w-4.5 h-4.5 border-2 border-gray-300 rounded-sm cursor-pointer accent-[#0e3b1f]"
              />
              <span className="text-[14px] text-gray-700 group-hover:text-gray-900">
                {d}% or more
              </span>
            </label>
          ))}
        </div>
      </Section>

      <Section title="Availability" defaultOpen={false}>
        <div className="space-y-0.5">
          {[
            { val: "in", label: "In Stock" },
            { val: "out", label: "Out of Stock" },
          ].map(({ val, label }) => (
            <label key={val} className="flex items-center gap-3 py-1.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={filters.inStock.includes(val)}
                onChange={() => toggleInStock(val)}
                className="w-4.5 h-4.5 border-2 border-gray-300 rounded-sm cursor-pointer accent-[#0e3b1f]"
              />
              <span className="text-[14px] text-gray-700 group-hover:text-gray-900">{label}</span>
            </label>
          ))}
        </div>
      </Section>
    </aside>
  );
};

export default FilterSidebar;
