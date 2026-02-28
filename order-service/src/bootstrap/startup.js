const connectDB = require("../config/db");

/**
 * Startup bootstrap — Single Responsibility: orchestrates service initialization.
 * Order service has no seed data — only needs a DB connection.
 */
const bootstrap = async () => {
  await connectDB();
};

module.exports = bootstrap;
