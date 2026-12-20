require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/portfolios", require("./routes/portfolioRoutes"));
app.use("/api/ai", require("./routes/aiRoutes"));
app.get("/", (_, res) => res.send("Creovia API is running."));
mongoose.connect(process.env.MONGODB_URI).then(() => {
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Creovia server listening on http://localhost:${port}`));
}).catch(err => console.error("MongoDB connection failed:", err.message));