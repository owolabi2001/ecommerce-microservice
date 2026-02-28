const mongoose = require("mongoose");

const connectDB = async (retries = 5) => {
  while (retries) {
    try {
      await mongoose.connect(process.env.MONGO_URI);
      console.log("[payment-service] MongoDB connected");
      return;
    } catch (err) {
      retries -= 1;
      console.error(`[payment-service] DB connection failed. Retries left: ${retries}`);
      if (!retries) throw err;
      await new Promise((res) => setTimeout(res, 3000));
    }
  }
};

module.exports = connectDB;
