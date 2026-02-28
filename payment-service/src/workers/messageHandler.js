const Transaction = require("../models/Transaction");

/**
 * Message Handler — Single Responsibility: processes a single RabbitMQ message
 * and persists it as a transaction record in MongoDB.
 *
 * Separated from the worker connection logic so it can be tested independently.
 *
 * @param {Object} channel  - Active amqplib channel (used for ack/nack)
 * @param {Object} msg      - Raw amqplib message from the queue
 */
const handleMessage = async (channel, msg) => {
  if (!msg) return;

  let payload;
  try {
    payload = JSON.parse(msg.content.toString());
    console.log("[message-handler] Received transaction:", payload);

    // Persist the transaction to the database
    const transaction = await Transaction.create({
      customerId: payload.customerId,
      orderId: payload.orderId,
      productId: payload.productId,
      amount: payload.amount,
    });

    console.log(`[message-handler] Transaction saved: ${transaction._id}`);

    // Acknowledge — tells RabbitMQ the message was processed successfully
    channel.ack(msg);
  } catch (err) {
    console.error("[message-handler] Failed to process message:", err.message);
    // Negative acknowledge — requeue the message for retry
    channel.nack(msg, false, true);
  }
};

module.exports = { handleMessage };
