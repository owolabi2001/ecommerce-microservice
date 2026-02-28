const express = require("express");
const router = express.Router();
const { getAllCustomers, getCustomerById, placeOrder } = require("../controllers/customerController");
const validate = require("../middleware/validate");
const { placeOrderSchema } = require("../middleware/schemas");

/**
 * @route   GET /customers
 * @desc    List all customers
 */
router.get("/", getAllCustomers);

/**
 * @route   GET /customers/:id
 * @desc    Get a customer by ID
 */
router.get("/:id", getCustomerById);

/**
 * @route   POST /customers/order
 * @desc    Place an order on behalf of a customer
 * @body    { customerId, productId, amount }
 * @middleware validate — Joi schema validation runs before the controller
 */
router.post("/order", validate(placeOrderSchema), placeOrder);

module.exports = router;
