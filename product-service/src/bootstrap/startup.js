const connectDB = require("../config/db");
const Product = require("../models/Product");
const { seedProducts } = require("../config/seed");

/**
 * Startup bootstrap — Single Responsibility: orchestrates service initialization.
 */
const bootstrap = async () => {
  await connectDB();

  const count = await Product.countDocuments();
  if (count === 0) {
    console.log("[product-service] No products found — running seed...");
    await seedProducts();
  }
};

module.exports = bootstrap;
