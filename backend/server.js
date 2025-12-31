const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const cors = require("cors");

const trafficRoutes = require("./routes/trafficRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use(
  "/videos",
  express.static(
    path.join(__dirname, "../ml-service/output")
  )
);
app.use("/api/traffic", trafficRoutes);

// MongoDB connection
mongoose
  .connect("mongodb+srv://telenapota01_db_user:n2B6RVpe8hqcWqGA@cluster0.gjlscrl.mongodb.net/?appName=Cluster0")
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error(err));

const PORT = 5001;
app.listen(PORT, () => {
  console.log(`🚀 Node server running on port ${PORT}`);
});
