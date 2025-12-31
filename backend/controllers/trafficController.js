const axios = require("axios");
const fs = require("fs");
const FormData = require("form-data");
const TrafficReport = require("../models/TrafficReport");

exports.analyzeTraffic = async (req, res) => {
  try {
    const videoPath = req.file.path;

    // Prepare form-data for Flask
    const formData = new FormData();
    formData.append("video", fs.createReadStream(videoPath));

    // Call Flask ML API
    const flaskResponse = await axios.post(
      "http://127.0.0.1:5000/analyze",
      formData,
      { headers: formData.getHeaders() }
    );

    const result = flaskResponse.data;

    // Save to MongoDB
  const report = new TrafficReport({
  videoName: req.file.originalname,
  averageCounts: result.average_counts,
  totalAverageVehicles: result.total_average_vehicles,
  trafficDensity: result.traffic_density,
  processedVideo: result.processed_video, // ✅ ADD THIS
});


    await report.save();

    // Delete uploaded file
    fs.unlinkSync(videoPath);

    res.json(report);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Traffic analysis failed" });
  }
};
