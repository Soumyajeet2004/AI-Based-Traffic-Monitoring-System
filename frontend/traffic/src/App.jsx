import { useState } from "react";
import UploadForm from "./components/UploadForm";
import TrafficResult from "./components/TrafficResult";
import "./App.css";

function App() {
  const [result, setResult] = useState(null);

  return (
    <div className="container">
      <h1>🚦 Traffic Monitoring System</h1>
      <UploadForm setResult={setResult} />
      {result && <TrafficResult result={result} />}
    </div>
  );
}

export default App;
