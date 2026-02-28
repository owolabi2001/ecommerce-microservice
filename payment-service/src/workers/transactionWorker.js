const amqp = require("amqplib");
const { handleMessage } = require("./messageHandler");
const { QUEUE_NAME } = require("../config/rabbitmq");

const RABBITMQ_URL = process.env.RABBITMQ_URL || "amqp://localhost";

/**
 * Transaction Worker — manages the RabbitMQ consumer
 * connection and delegates message processing to the message handler.
 *
 * Connection/retry logic lives here. Actual message processing logic lives
 * in messageHandler.js — keeping the two concerns separated.
 */
const startWorker = async (retries = 10) => {
  while (retries) {
    try {
      const connection = await amqp.connect(RABBITMQ_URL);
      const channel = await connection.createChannel();

      await channel.assertQueue(QUEUE_NAME, { durable: true });

      // Process one message at a time (fair dispatch)
      channel.prefetch(1);

      console.log(`[worker] Listening on queue "${QUEUE_NAME}"...`);

      // Delegate message processing to the handler
      channel.consume(QUEUE_NAME, (msg) => handleMessage(channel, msg));

      connection.on("close", () => {
        console.warn("[worker] RabbitMQ connection closed. Restarting worker...");
        setTimeout(() => startWorker(), 5000);
      });

      return; // Successfully started
    } catch (err) {
      retries -= 1;
      console.error(`[worker] RabbitMQ connection failed. Retries left: ${retries}`);
      if (!retries) {
        console.error("[worker] Could not connect to RabbitMQ. Worker not started.");
        return;
      }
      await new Promise((res) => setTimeout(res, 3000));
    }
  }
};

module.exports = { startWorker };
