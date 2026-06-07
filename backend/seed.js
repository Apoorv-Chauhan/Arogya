require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const img1 = 'https://images.pexels.com/photos/5887590/pexels-photo-5887590.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940';
const img2 = 'https://images.unsplash.com/photo-1572232189109-8462e31c1202?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODh8MHwxfHNlYXJjaHw0fHx0ZWElMjBwYWNrYWdpbmd8ZW58MHx8fHwxNzgwODA2NjQyfDA&ixlib=rb-4.1.0&q=85';
const img3 = 'https://images.unsplash.com/photo-1527398317618-b3da8a79e0ca?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODh8MHwxfHNlYXJjaHwxfHx0ZWElMjBwYWNrYWdpbmd8ZW58MHx8fHwxNzgwODA2NjQyfDA&ixlib=rb-4.1.0&q=85';
const img4 = 'https://images.pexels.com/photos/27509152/pexels-photo-27509152.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940';
const img5 = 'https://images.unsplash.com/photo-1651761483492-7d2e26dd3455?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDN8MHwxfHNlYXJjaHwxfHxjb2ZmZWUlMjBwYWNrYWdpbmd8ZW58MHx8fHwxNzgwODA2NjQyfDA&ixlib=rb-4.1.0&q=85';
const img6 = 'https://images.unsplash.com/photo-1672854824277-5c142923c5ee?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDN8MHwxfHNlYXJjaHw0fHxjb2ZmZWUlMjBwYWNrYWdpbmd8ZW58MHx8fHwxNzgwODA2NjQyfDA&ixlib=rb-4.1.0&q=85';
const img7 = 'https://images.unsplash.com/photo-1512372388054-a322888e67a6?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDN8MHwxfHNlYXJjaHwzfHxjb2ZmZWUlMjBwYWNrYWdpbmd8ZW58MHx8fHwxNzgwODA2NjQyfDA&ixlib=rb-4.1.0&q=85';
const img8 = 'https://images.pexels.com/photos/3229967/pexels-photo-3229967.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940';

const products = [
  { name: 'Organic Green Tea - 100g', category: 'GREEN TEA', image: img2, sale: false, rating: 4, reviews: 156, priceFrom: 199, priceOriginal: 299, discount: 33, inStock: true },
  { name: 'Chamomile Herbal Tea Bags - 25 Count', category: 'HERBAL TEA', image: img3, sale: false, rating: 4, reviews: 89, priceFrom: 349, priceOriginal: 499, discount: 30, inStock: true },
  { name: "Woodi Peck's Araku Organic Black Coffee - 250g", category: 'COFFEE', image: img5, sale: true, rating: 5, reviews: 286, priceFrom: 899, priceOriginal: 1249, discount: 28, inStock: true },
  { name: 'Phalada Pure & Sure Organic Coconut Milk - 160ml', category: 'ORGANIC BEVERAGES', image: img1, sale: false, rating: 4, reviews: 128, priceFrom: 249, priceOriginal: 349, discount: 29, inStock: true },
  { name: 'Tulsi Ginger Immunity Tea - 25 Bags', category: 'HERBAL TEA', image: img4, sale: false, rating: 3, reviews: 42, priceFrom: 149, priceOriginal: 199, discount: 25, inStock: false },
  { name: 'Premium Darjeeling First Flush Tea - 100g', category: 'TEA', image: img3, sale: true, rating: 5, reviews: 312, priceFrom: 1199, priceOriginal: 1749, discount: 31, inStock: true },
  { name: 'Nutriboat Okra Chips - Spiced & Stormy', category: 'SWEETS & SAVOURIES', image: img7, sale: false, rating: 3, reviews: 67, priceFrom: 299, priceOriginal: 399, discount: 25, inStock: true },
  { name: 'Cold Brew Coffee Sachets - 10 Pack', category: 'COFFEE', image: img8, sale: false, rating: 4, reviews: 203, priceFrom: 699, priceOriginal: 899, discount: 22, inStock: true },
  { name: 'Ashwagandha Stress Relief Tea', category: 'HERBAL TEA', image: img2, sale: false, rating: 4, reviews: 95, priceFrom: 449, priceOriginal: 599, discount: 25, inStock: true },
  { name: 'Instant Turmeric Golden Latte Mix - 200g', category: 'HERBAL TEA', image: img1, sale: false, rating: 4, reviews: 178, priceFrom: 599, priceOriginal: 799, discount: 25, inStock: true },
  { name: 'Earl Grey Premium Loose Leaf Tea - 100g', category: 'TEA', image: img4, sale: false, rating: 5, reviews: 241, priceFrom: 799, priceOriginal: 999, discount: 20, inStock: true },
  { name: 'Peppermint Digestive Tea Bags - 20 Count', category: 'HERBAL TEA', image: img2, sale: false, rating: 3, reviews: 56, priceFrom: 249, priceOriginal: 349, discount: 29, inStock: false },
  { name: 'Matcha Green Tea Powder - 50g', category: 'GREEN TEA', image: img5, sale: true, rating: 5, reviews: 189, priceFrom: 1499, priceOriginal: 1999, discount: 25, inStock: true },
  { name: 'Cinnamon Chai Masala Blend - 150g', category: 'TEA', image: img6, sale: false, rating: 4, reviews: 134, priceFrom: 199, priceOriginal: 299, discount: 33, inStock: true },
  { name: 'Organic Lemongrass Ginger Tea - 25 Bags', category: 'HERBAL TEA', image: img3, sale: false, rating: 3, reviews: 78, priceFrom: 299, priceOriginal: 399, discount: 25, inStock: true },
  { name: 'Dark Roast Arabica Coffee Blend - 250g', category: 'COFFEE', image: img7, sale: false, rating: 4, reviews: 167, priceFrom: 799, priceOriginal: 1099, discount: 27, inStock: true },
  { name: 'Moringa Mint Green Tea - 25 Bags', category: 'GREEN TEA', image: img2, sale: false, rating: 4, reviews: 112, priceFrom: 549, priceOriginal: 699, discount: 21, inStock: true },
  { name: 'Hibiscus Flower Herbal Tea - 20 Bags', category: 'HERBAL TEA', image: img4, sale: false, rating: 3, reviews: 45, priceFrom: 399, priceOriginal: 549, discount: 27, inStock: false },
  { name: 'Assam CTC Premium Breakfast Tea - 250g', category: 'TEA', image: img3, sale: false, rating: 5, reviews: 389, priceFrom: 349, priceOriginal: 449, discount: 22, inStock: true },
  { name: 'Decaf Arabica Coffee Powder - 200g', category: 'COFFEE', image: img5, sale: false, rating: 4, reviews: 94, priceFrom: 1199, priceOriginal: 1499, discount: 20, inStock: true },
  { name: 'Rose Petal Herbal Tea Bags - 20 Count', category: 'HERBAL TEA', image: img2, sale: true, rating: 4, reviews: 87, priceFrom: 449, priceOriginal: 599, discount: 25, inStock: true },
  { name: 'Classic Masala Chai Powder - 200g', category: 'TEA', image: img1, sale: false, rating: 5, reviews: 298, priceFrom: 299, priceOriginal: 399, discount: 25, inStock: true },
  { name: 'White Tea Premium Loose Leaf - 50g', category: 'TEA', image: img4, sale: false, rating: 5, reviews: 76, priceFrom: 1799, priceOriginal: 2299, discount: 22, inStock: true },
  { name: 'Rooibos Red Bush Tea - 20 Bags', category: 'HERBAL TEA', image: img3, sale: false, rating: 4, reviews: 102, priceFrom: 499, priceOriginal: 649, discount: 23, inStock: false },
  { name: 'Ginger Lemon Detox Tea - 25 Bags', category: 'HERBAL TEA', image: img6, sale: false, rating: 3, reviews: 61, priceFrom: 249, priceOriginal: 349, discount: 29, inStock: true },
  { name: 'Organic Coffee Beans - 500g', category: 'COFFEE', image: img8, sale: true, rating: 5, reviews: 203, priceFrom: 1499, priceOriginal: 1899, discount: 21, inStock: true },
  { name: 'Spearmint Fresh Herbal Tea - 20 Bags', category: 'HERBAL TEA', image: img2, sale: false, rating: 3, reviews: 38, priceFrom: 199, priceOriginal: 269, discount: 26, inStock: true },
  { name: 'Ayurvedic Immunity Boost Tea - 30 Bags', category: 'HERBAL TEA', image: img1, sale: false, rating: 4, reviews: 145, priceFrom: 549, priceOriginal: 749, discount: 27, inStock: true },
  { name: 'Oolong Tea Premium Loose Leaf - 50g', category: 'TEA', image: img5, sale: false, rating: 5, reviews: 167, priceFrom: 999, priceOriginal: 1399, discount: 29, inStock: true },
  { name: '3-in-1 Instant Coffee Mix Sachets - 20 Pack', category: 'COFFEE', image: img6, sale: false, rating: 3, reviews: 234, priceFrom: 399, priceOriginal: 499, discount: 20, inStock: true },
  { name: 'Lavender Calming Bedtime Tea - 20 Bags', category: 'HERBAL TEA', image: img3, sale: false, rating: 4, reviews: 82, priceFrom: 349, priceOriginal: 479, discount: 27, inStock: false },
  { name: 'Kashmiri Kahwa Premium Tea - 100g', category: 'TEA', image: img7, sale: true, rating: 5, reviews: 156, priceFrom: 699, priceOriginal: 949, discount: 26, inStock: true },
  { name: 'Black Tea Bags - 100 Count', category: 'TEA', image: img4, sale: false, rating: 4, reviews: 432, priceFrom: 249, priceOriginal: 329, discount: 24, inStock: true },
  { name: 'Espresso Roast Coffee Powder - 200g', category: 'COFFEE', image: img5, sale: false, rating: 4, reviews: 189, priceFrom: 799, priceOriginal: 1099, discount: 27, inStock: true },
  { name: 'Digestive Fennel Herbal Tea - 25 Bags', category: 'HERBAL TEA', image: img2, sale: false, rating: 3, reviews: 73, priceFrom: 299, priceOriginal: 399, discount: 25, inStock: true },
  { name: 'Pu-erh Aged Tea Cake - 100g', category: 'TEA', image: img1, sale: true, rating: 5, reviews: 54, priceFrom: 1299, priceOriginal: 1799, discount: 28, inStock: true },
  { name: 'Vanilla Rooibos Dessert Tea - 20 Bags', category: 'HERBAL TEA', image: img3, sale: false, rating: 4, reviews: 91, priceFrom: 449, priceOriginal: 599, discount: 25, inStock: false },
  { name: 'South Indian Filter Coffee Blend - 250g', category: 'COFFEE', image: img8, sale: false, rating: 5, reviews: 312, priceFrom: 649, priceOriginal: 849, discount: 24, inStock: true },
  { name: 'Butterfly Pea Flower Blue Tea - 30g', category: 'HERBAL TEA', image: img6, sale: false, rating: 4, reviews: 108, priceFrom: 499, priceOriginal: 699, discount: 29, inStock: true },
  { name: 'Organic Masala Tea Powder - 250g', category: 'TEA', image: img7, sale: false, rating: 4, reviews: 267, priceFrom: 199, priceOriginal: 269, discount: 26, inStock: true },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log(`Seeded ${products.length} products successfully`);
  await mongoose.connection.close();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
