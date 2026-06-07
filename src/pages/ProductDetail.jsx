import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Header from "../components/Header";
import { Star, ChevronRight, ShoppingCart, Minus, Plus, CheckCircle, XCircle } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const ProductDetail = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { isLoggedIn, openAuthModal } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [cartMsg, setCartMsg] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/products/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error("Product not found");
        return r.json();
      })
      .then((data) => setProduct(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    if (!isLoggedIn) {
      openAuthModal();
      return;
    }
    const result = await addToCart(product._id, quantity);
    if (result.error) {
      setCartMsg({ type: "error", text: result.error });
    } else {
      setCartMsg({ type: "success", text: "Added to cart!" });
    }
    setTimeout(() => setCartMsg(null), 2500);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#eef0f3]" style={{ fontFamily: "'Open Sans', sans-serif" }}>
        <Header />
        <main className="max-w-375 mx-auto px-4 lg:px-8 py-10">
          <div className="flex flex-col lg:flex-row gap-10 animate-pulse">
            <div className="lg:w-[480px] h-[420px] bg-gray-200 rounded-md" />
            <div className="flex-1 space-y-4 pt-4">
              <div className="h-7 bg-gray-200 rounded w-3/4" />
              <div className="h-4 bg-gray-200 rounded w-1/3" />
              <div className="h-10 bg-gray-200 rounded w-1/2" />
              <div className="h-12 bg-gray-200 rounded w-full" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-[#eef0f3]" style={{ fontFamily: "'Open Sans', sans-serif" }}>
        <Header />
        <main className="max-w-375 mx-auto px-4 lg:px-8 py-16 text-center">
          <p className="text-gray-600 text-[16px] mb-4">{error || "Product not found"}</p>
          <Link to="/" className="text-[#0e3b1f] font-medium hover:underline">
            Back to Products
          </Link>
        </main>
      </div>
    );
  }

  const savings = product.priceOriginal - product.priceFrom;

  return (
    <div
      className="min-h-screen bg-[#eef0f3]"
      style={{ fontFamily: "'Open Sans', 'Helvetica Neue', Arial, sans-serif" }}
    >
      <Header />

      <main className="max-w-375 mx-auto px-4 lg:px-8 py-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-[13.5px] text-gray-600 mb-6 flex-wrap">
          <Link to="/" className="hover:text-[#0e3b1f] hover:underline">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
          <Link to="/" className="hover:text-[#0e3b1f] hover:underline">Beverage Products</Link>
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
          <span className="text-gray-900 line-clamp-1">{product.name}</span>
        </nav>

        <div className="flex flex-col lg:flex-row gap-10 bg-white rounded-md border border-gray-100 shadow-sm p-6 lg:p-10">
          {/* Image */}
          <div className="lg:w-[420px] shrink-0 flex items-center justify-center bg-[#f9fafb] rounded-md h-[340px] lg:h-[420px] relative">
            {product.sale && (
              <span className="absolute top-4 left-0 bg-[#1a73e8] text-white text-[12px] italic font-medium px-3 py-1 rounded-sm shadow">
                Sale!
              </span>
            )}
            <img
              src={product.image}
              alt={product.name}
              className="max-h-full max-w-full object-contain"
            />
          </div>

          {/* Details */}
          <div className="flex-1 flex flex-col">
            <p className="text-[12.5px] tracking-wider text-gray-500 font-medium mb-2">
              {product.category}
            </p>

            <h1 className="text-[22px] lg:text-[26px] font-bold text-gray-900 leading-snug mb-3">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-5">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < product.rating
                        ? "fill-[#f6a623] text-[#f6a623]"
                        : "fill-gray-200 text-gray-200"
                    }`}
                    strokeWidth={0}
                  />
                ))}
              </div>
              <span className="text-[13.5px] text-gray-600">
                {product.rating}.0 · {product.reviews} Reviews
              </span>
            </div>

            {/* Price block */}
            <div className="bg-[#f3f8ee] rounded-md px-5 py-4 mb-5">
              <div className="flex items-baseline gap-3 mb-1">
                <span className="text-[28px] font-bold text-gray-900">
                  ₹{product.priceFrom.toLocaleString("en-IN")}
                </span>
                <span className="text-[16px] text-gray-400 line-through">
                  ₹{product.priceOriginal.toLocaleString("en-IN")}
                </span>
                <span className="text-[14px] font-semibold text-[#86c441]">
                  {product.discount}% off
                </span>
              </div>
              <p className="text-[13px] text-[#2a7a3b] font-medium">
                You save ₹{savings.toLocaleString("en-IN")}
              </p>
            </div>

            {/* Stock */}
            <div className="flex items-center gap-2 mb-6">
              {product.inStock ? (
                <>
                  <CheckCircle className="w-4.5 h-4.5 text-green-600" strokeWidth={2} />
                  <span className="text-[13.5px] text-green-700 font-medium">In Stock</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4.5 h-4.5 text-red-500" strokeWidth={2} />
                  <span className="text-[13.5px] text-red-600 font-medium">Out of Stock</span>
                </>
              )}
            </div>

            {/* Quantity + Add to Cart */}
            {product.inStock && (
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center border border-gray-300 rounded-sm overflow-hidden">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-11 flex items-center justify-center text-gray-700 hover:bg-gray-100 transition-colors"
                  >
                    <Minus className="w-4 h-4" strokeWidth={2} />
                  </button>
                  <span className="w-12 h-11 flex items-center justify-center text-[15px] font-semibold border-x border-gray-300">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-10 h-11 flex items-center justify-center text-gray-700 hover:bg-gray-100 transition-colors"
                  >
                    <Plus className="w-4 h-4" strokeWidth={2} />
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  className="flex-1 flex items-center justify-center gap-2 h-11 bg-[#0e3b1f] text-white text-[14px] font-semibold rounded-sm hover:bg-[#1a5c30] transition-colors"
                >
                  <ShoppingCart className="w-4.5 h-4.5" strokeWidth={2} />
                  {isLoggedIn ? "Add to Cart" : "Login to Add"}
                </button>
              </div>
            )}

            {/* Cart feedback */}
            {cartMsg && (
              <p
                className={`text-[13.5px] font-medium px-3 py-2 rounded-sm ${
                  cartMsg.type === "success"
                    ? "bg-green-50 text-green-700 border border-green-200"
                    : "bg-red-50 text-red-700 border border-red-200"
                }`}
              >
                {cartMsg.text}
              </p>
            )}

            <div className="mt-auto pt-6 border-t border-gray-100">
              <Link
                to="/"
                className="text-[13.5px] text-[#0e3b1f] font-medium hover:underline"
              >
                ← Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProductDetail;
