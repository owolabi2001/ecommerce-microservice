const mongoose = require("mongoose");
const Order = require("../models/Order");
const { sendPaymentRequest } = require("../services/paymentGateway");
const { paginate } = require("../utils/paginate");

/**
 * POST /orders
 * Creates a new order and forwards a payment request to the Payment Service.
 *
 * Uses a MongoDB session transaction to ensure atomicity:
 * - If the order saves but the payment request fails → the order is rolled back.
 * - Both operations succeed or neither is persisted.
 *
 * Request body: { customerId, productId, amount } — validated upstream by Joi middleware.
 */
const createOrder = async (req, res) => {
  const { customerId, productId, amount } = req.body;

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const [order] = await Order.create(
      [{ customerId, productId, amount, orderStatus: "pending" }],
      { session }
    );

    console.log(`[order-service] Order created: ${order._id} — forwarding to payment service`);

    await sendPaymentRequest({
      customerId: order.customerId,
      orderId: order._id,
      productId: order.productId,
      amount: order.amount,
    });

    await session.commitTransaction();

    console.log(`[order-service] Transaction committed for order: ${order._id}`);

    res.status(201).json({
      success: true,
      message: "Order created. Payment is being processed.",
      data: {
        customerId: order.customerId,
        orderId: order._id,
        productId: order.productId,
        orderStatus: order.orderStatus,
      },
    });
  } catch (err) {
    // Roll back the order save if anything failed
    await session.abortTransaction();
    console.error(`[order-service] Transaction aborted: ${err.message}`);
    res.status(500).json({ success: false, message: err.message });
  } finally {
    // Always release the session back to the connection pool
    session.endSession();
  }
};

/**
 * GET /orders?page=1&limit=10
 * Returns a paginated list of orders.
 */
const getAllOrders = async (req, res) => {
  try {
    const result = await paginate(Order, req.query);
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * GET /orders/:id
 * Returns a single order by ID.
 */
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });
    res.json({ success: true, data: order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { createOrder, getAllOrders, getOrderById };
