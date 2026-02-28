const mongoose = require("mongoose");

/**
 * Connects to MongoDB using the MONGO_URI environment variable.
 * Retries up to 5 times on failure before throwing.
 */
const connectDB = async (retries = 5) => {
  while (retries) {
    try {
      await mongoose.connect(process.env.MONGO_URI);
      console.log("[customer-service] MongoDB connected");
      return;
    } catch (err) {
      retries -= 1;
      console.error(`[customer-service] DB connection failed. Retries left: ${retries}`);
      if (!retries) throw err;
      await new Promise((res) => setTimeout(res, 3000));
    }
  }
};

module.exports = connectDB;
