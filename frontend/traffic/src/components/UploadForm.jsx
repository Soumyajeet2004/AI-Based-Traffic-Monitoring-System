import { useState } from "react";
import axios from "axios";

function UploadForm({ setResult }) {
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!video) {
      alert("Please select a video");
      return;
    }

    const formData = new FormData();
    formData.append("video", video);

    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:5001/api/traffic/upload",
        formData
      );
      setResult(response.data);
    } catch (err) {
      alert("Upload failed");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="file"
        accept="video/mp4"
        onChange={(e) => setVideo(e.target.files[0])}
      />
      <button type="submit">
        {loading ? "Analyzing..." : "Upload & Analyze"}
      </button>
    </form>
  );
}

export default UploadForm;
