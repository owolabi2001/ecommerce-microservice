require("dotenv").config();
const express = require("express");
const orderRoutes = require("./routes/orderRoutes");

const app = express();
const PORT = process.env.PORT || 3003;

app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "ok", service: "order-service" }));
app.use("/orders", orderRoutes);
app.use((req, res) => res.status(404).json({ success: false, message: "Route not found" }));

/**
 * index.js — Single Responsibility: creates the Express app and starts the server.
 * Bootstrap is skipped in test environment — tests/setup.js manages the DB connection.
 */
if (process.env.NODE_ENV !== "test") {
  const bootstrap = require("./bootstrap/startup");
  bootstrap()
    .then(() => app.listen(PORT, () => console.log(`[order-service] Running on port ${PORT}`)))
    .catch((err) => {
      console.error("[order-service] Startup error:", err.message);
      process.exit(1);
    });
}

module.exports = app;
