const Product = require("../models/Product");
const { paginate } = require("../utils/paginate");

/**
 * GET /products?page=1&limit=10
 * Returns a paginated list of products.
 */
const getAllProducts = async (req, res) => {
  try {
    const result = await paginate(Product, req.query);
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * GET /products/:id
 * Returns a single product by ID.
 */
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    res.json({ success: true, data: product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAllProducts, getProductById };
