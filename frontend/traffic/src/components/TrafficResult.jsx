import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

function TrafficResult({ result }) {
  const densityColor =
    result.trafficDensity === "LOW"
      ? "#2ecc71"
      : result.trafficDensity === "MEDIUM"
      ? "#f39c12"
      : "#e74c3c";

  const chartData = {
    labels: ["Cars", "Motorcycles", "Buses", "Trucks"],
    datasets: [
      {
        label: "Average Vehicles per Frame",
        data: [
          result.averageCounts.car,
          result.averageCounts.motorcycle,
          result.averageCounts.bus,
          result.averageCounts.truck,
        ],
        backgroundColor: [
          "#3498db",
          "#9b59b6",
          "#f1c40f",
          "#e67e22",
        ],
      },
    ],
  };

  return (
    <div className="result">
      <h2>📊 Traffic Analysis</h2>

      {/* Video */}
      <video width="100%" controls>
        <source
          src={`http://localhost:5001/videos/${result.processedVideo}`}
          type="video/mp4"
        />
      </video>

      {/* Density Badge */}
      <div
        className="density-badge"
        style={{ backgroundColor: densityColor }}
      >
        Traffic Density: {result.trafficDensity}
      </div>

      {/* Stat Cards */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <h3>🚗 Cars</h3>
          <p>{result.averageCounts.car}</p>
        </div>

        <div className="stat-card purple">
          <h3>🏍 Motorcycles</h3>
          <p>{result.averageCounts.motorcycle}</p>
        </div>

        <div className="stat-card yellow">
          <h3>🚌 Buses</h3>
          <p>{result.averageCounts.bus}</p>
        </div>

        <div className="stat-card orange">
          <h3>🚚 Trucks</h3>
          <p>{result.averageCounts.truck}</p>
        </div>
      </div>

      {/* Chart */}
      <div className="chart-container">
        <Bar data={chartData} />
      </div>
    </div>
  );
}

export default TrafficResult;
