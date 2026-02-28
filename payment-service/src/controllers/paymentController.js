const { publishToQueue } = require("../config/rabbitmq");

/**
 * POST /payments
 * Receives a payment request from the Order Service.
 * Input is already validated by the Joi middleware before reaching here.
 *
 * It publishes the transaction details to the RabbitMQ queue and returns
 * an acknowledgment. The worker (transactionWorker.js) consumes the queue
 * and saves the transaction to MongoDB asynchronously.
 *
 * Request body: { customerId, orderId, productId, amount }
 */
const processPayment = (req, res) => {
  try {
    const { customerId, orderId, productId, amount } = req.body;

    const transactionPayload = { customerId, orderId, productId, amount };

    // Publish to RabbitMQ — the worker will persist this asynchronously
    publishToQueue(transactionPayload);

    res.status(202).json({
      success: true,
      message: "Payment received and queued for processing",
      data: transactionPayload,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { processPayment };
