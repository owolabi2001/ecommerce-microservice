const express = require("express");
const router = express.Router();
const { createOrder, getAllOrders, getOrderById } = require("../controllers/orderController");
const validate = require("../middleware/validate");
const { createOrderSchema } = require("../middleware/schemas");

/**
 * @route   POST /orders
 * @desc    Create a new order and trigger payment
 * @body    { customerId, productId, amount }
 * @middleware validate — Joi schema validation runs before the controller
 */
router.post("/", validate(createOrderSchema), createOrder);

/**
 * @route   GET /orders
 * @desc    List all orders
 */
router.get("/", getAllOrders);

/**
 * @route   GET /orders/:id
 * @desc    Get an order by ID
 */
router.get("/:id", getOrderById);

module.exports = router;
