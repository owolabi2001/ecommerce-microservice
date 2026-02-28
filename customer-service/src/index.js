require("dotenv").config();
const express = require("express");
const customerRoutes = require("./routes/customerRoutes");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "ok", service: "customer-service" }));
app.use("/customers", customerRoutes);
app.use((req, res) => res.status(404).json({ success: false, message: "Route not found" }));

/**
 * index.js — Single Responsibility: creates the Express app and starts the server.
 * Bootstrap (DB connection + seeding) is skipped in test environment since
 * tests/setup.js manages the in-memory MongoDB connection directly.
 */
if (process.env.NODE_ENV !== "test") {
  const bootstrap = require("./bootstrap/startup");
  bootstrap()
    .then(() => app.listen(PORT, () => console.log(`[customer-service] Running on port ${PORT}`)))
    .catch((err) => {
      console.error("[customer-service] Startup error:", err.message);
      process.exit(1);
    });
}

module.exports = app;
