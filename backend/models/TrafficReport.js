const mongoose = require("mongoose");

const TrafficReportSchema = new mongoose.Schema({
  videoName: String,
  averageCounts: {
    car: Number,
    motorcycle: Number,
    bus: Number,
    truck: Number,
  },
  totalAverageVehicles: Number,
  trafficDensity: String,
  processedVideo: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("TrafficReport", TrafficReportSchema);
