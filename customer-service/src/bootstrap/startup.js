const connectDB = require("../config/db");
const Customer = require("../models/Customer");
const { seedCustomers } = require("../config/seed");

/**
 * Startup bootstrap — Single Responsibility: orchestrates service initialization.
 * Handles DB connection and conditional seeding before the HTTP server starts.
 */
const bootstrap = async () => {
  await connectDB();

  const count = await Customer.countDocuments();
  if (count === 0) {
    console.log("[customer-service] No customers found — running seed...");
    await seedCustomers();
  }
};

module.exports = bootstrap;
