const express = require("express");
const router = express.Router();
const { getAllProducts, getProductById } = require("../controllers/productController");

/**
 * @route   GET /products
 * @desc    List all products
 */
router.get("/", getAllProducts);

/**
 * @route   GET /products/:id
 * @desc    Get a product by ID
 */
router.get("/:id", getProductById);

module.exports = router;
