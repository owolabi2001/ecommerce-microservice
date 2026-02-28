const amqp = require("amqplib");

const RABBITMQ_URL = process.env.RABBITMQ_URL || "amqp://localhost";
const QUEUE_NAME = "transaction_queue";

let channel = null;

/**
 * Establishes a connection to RabbitMQ and creates a persistent channel.
 * Retries up to 10 times with a 3-second delay.
 */
const connectRabbitMQ = async (retries = 10) => {
  while (retries) {
    try {
      const connection = await amqp.connect(RABBITMQ_URL);
      channel = await connection.createChannel();

      // Declare a durable queue so messages survive broker restarts
      await channel.assertQueue(QUEUE_NAME, { durable: true });

      console.log(`[payment-service] RabbitMQ connected. Queue "${QUEUE_NAME}" ready.`);

      connection.on("close", () => {
        console.warn("[payment-service] RabbitMQ connection closed. Reconnecting...");
        channel = null;
        setTimeout(() => connectRabbitMQ(), 5000);
      });

      return channel;
    } catch (err) {
      retries -= 1;
      console.error(`[payment-service] RabbitMQ connection failed. Retries left: ${retries}`);
      if (!retries) throw err;
      await new Promise((res) => setTimeout(res, 3000));
    }
  }
};

/**
 * Publishes a message to the transaction queue.
 * @param {Object} payload - Transaction details to enqueue
 */
const publishToQueue = (payload) => {
  if (!channel) throw new Error("RabbitMQ channel not initialized");

  const message = JSON.stringify(payload);

  // persistent: true ensures the message survives broker restart
  channel.sendToQueue(QUEUE_NAME, Buffer.from(message), { persistent: true });
  console.log(`[payment-service] Message published to "${QUEUE_NAME}":`, payload);
};

module.exports = { connectRabbitMQ, publishToQueue, QUEUE_NAME };
