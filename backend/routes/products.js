const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

router.get('/', async (req, res) => {
  try {
    const {
      minPrice = 0,
      maxPrice = 99999,
      rating,
      discount,
      inStock,
      search,
      sort = 'relevance',
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {
      priceFrom: { $gte: Number(minPrice), $lte: Number(maxPrice) },
    };

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { category: regex }];
    }
    if (rating) filter.rating = { $gte: Number(rating) };
    if (discount) filter.discount = { $gte: Number(discount) };
    if (inStock === 'true') filter.inStock = true;
    if (inStock === 'false') filter.inStock = false;

    const sortMap = {
      price_asc: { priceFrom: 1 },
      price_desc: { priceFrom: -1 },
      newest: { createdAt: -1 },
      top_rated: { rating: -1, reviews: -1 },
      relevance: { _id: 1 },
    };

    const sortOption = sortMap[sort] || sortMap.relevance;
    const skip = (Number(page) - 1) * Number(limit);

    const [products, total] = await Promise.all([
      Product.find(filter).sort(sortOption).skip(skip).limit(Number(limit)),
      Product.countDocuments(filter),
    ]);

    res.json({
      products,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
