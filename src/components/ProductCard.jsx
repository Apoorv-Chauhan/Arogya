import React from "react";
import { Link } from "react-router-dom";
import { Star } from "lucide-react";

const ProductCard = ({ product }) => {
  return (
    <div className="relative bg-white rounded-md border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden flex flex-col">
      {/* Badges */}
      {product.sale && (
        <div className="absolute top-3 left-0 z-10">
          <span className="bg-[#1a73e8] text-white text-[12px] italic font-medium px-3 py-1 rounded-sm shadow">
            Sale!
          </span>
        </div>
      )}
      {!product.inStock && (
        <div className="absolute top-3 right-3 z-10">
          <span className="bg-gray-500 text-white text-[11px] font-medium px-2 py-0.5 rounded-sm">
            Out of Stock
          </span>
        </div>
      )}

      {/* Image */}
      <Link
        to={`/products/${product._id}`}
        className="px-6 pt-8 pb-4 flex items-center justify-center h-57.5 bg-white"
      >
        <img
          src={product.image}
          alt={product.name}
          className="max-h-full max-w-full object-contain transition-transform duration-300 hover:scale-105"
        />
      </Link>

      {/* Content */}
      <div className="px-5 pb-5 flex flex-col flex-1">
        <Link
          to={`/products/${product._id}`}
          className="text-[14.5px] text-gray-800 leading-snug hover:text-[#0e3b1f] underline decoration-gray-300 underline-offset-2 hover:decoration-[#0e3b1f] line-clamp-2 min-h-[44px]"
        >
          {product.name}
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mt-2">
          <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-3.5 h-3.5 ${
                  i < product.rating
                    ? "fill-[#f6a623] text-[#f6a623]"
                    : "fill-gray-200 text-gray-200"
                }`}
                strokeWidth={0}
              />
            ))}
          </div>
          <span className="text-[12.5px] text-gray-600">({product.reviews} Reviews)</span>
        </div>

        {/* Price */}
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-[13.5px] text-gray-700">From:</span>
          <span className="text-[15px] font-semibold text-gray-900">
            ₹{product.priceFrom.toLocaleString("en-IN")}
          </span>
          <span className="text-[13px] text-gray-400 line-through">
            ₹{product.priceOriginal.toLocaleString("en-IN")}
          </span>
        </div>

        {/* Category */}
        <div className="mt-3 text-[12.5px] tracking-wider text-gray-700 font-medium">
          {product.category}
        </div>

        {/* Quick view */}
        <Link
          to={`/products/${product._id}`}
          className="mt-4 w-full py-2.5 border-2 border-[#86c441] text-gray-800 text-[14px] font-medium rounded-sm hover:bg-[#86c441] hover:text-white transition-colors duration-200 text-center"
        >
          Quick view
        </Link>
      </div>
    </div>
  );
};

export default ProductCard;
