const express = require("express");
const router = express.Router();
const { processPayment } = require("../controllers/paymentController");
const validate = require("../middleware/validate");
const { processPaymentSchema } = require("../middleware/schemas");

/**
 * @route   POST /payments
 * @desc    Accept and queue a payment transaction
 * @body    { customerId, orderId, productId, amount }
 * @middleware validate — Joi schema validation runs before the controller
 */
router.post("/", validate(processPaymentSchema), processPayment);

module.exports = router;
