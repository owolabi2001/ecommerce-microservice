const Product = require("../models/Product");

/**
 * Seed — Single Responsibility: inserts initial product records into the DB.
 */
const seedProducts = async () => {
  const products = [
    { name: "Wireless Headphones",  description: "Noise-cancelling over-ear headphones", price: 149.99, stock: 50,  category: "Electronics" },
    { name: "Mechanical Keyboard",  description: "TKL mechanical keyboard with RGB",       price: 89.99,  stock: 30,  category: "Electronics" },
    { name: "Running Shoes",        description: "Lightweight breathable running shoes",    price: 59.99,  stock: 100, category: "Footwear"    },
    { name: "Coffee Maker",         description: "12-cup programmable coffee maker",        price: 39.99,  stock: 75,  category: "Kitchen"     },
    { name: "Yoga Mat",             description: "Non-slip eco-friendly yoga mat",          price: 29.99,  stock: 200, category: "Sports"      },
  ];

  await Product.insertMany(products);
  console.log(`[seed] Inserted ${products.length} product(s).`);
};

module.exports = { seedProducts };
