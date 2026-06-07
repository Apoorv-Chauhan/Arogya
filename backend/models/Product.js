const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String, required: true },
    image: { type: String, required: true },
    sale: { type: Boolean, default: false },
    rating: { type: Number, required: true, min: 1, max: 5 },
    reviews: { type: Number, default: 0 },
    priceFrom: { type: Number, required: true },
    priceOriginal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    inStock: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
