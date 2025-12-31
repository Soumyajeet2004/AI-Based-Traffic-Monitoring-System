const express = require("express");
const multer = require("multer");
const { analyzeTraffic } = require("../controllers/trafficController");

const router = express.Router();

// Multer config
const upload = multer({ dest: "uploads/" });

router.post("/upload", upload.single("video"), analyzeTraffic);

module.exports = router;
