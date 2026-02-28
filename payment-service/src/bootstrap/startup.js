const connectDB = require("../config/db");
const { connectRabbitMQ } = require("../config/rabbitmq");
const { startWorker } = require("../workers/transactionWorker");

/**
 * Startup bootstrap — Single Responsibility: orchestrates service initialization.
 * Connects to MongoDB, RabbitMQ (publisher channel), and starts the consumer worker.
 */
const bootstrap = async () => {
  await connectDB();
  await connectRabbitMQ();
  await startWorker();
};

module.exports = bootstrap;
