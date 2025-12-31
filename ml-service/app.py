from flask import Flask, request, jsonify
from ultralytics import YOLO
import cv2
import os
import tempfile
import time

app = Flask(__name__)

# Load YOLO model once at startup
model = YOLO("yolov8n.pt")

# Vehicle classes
VEHICLE_CLASSES = ["car", "motorcycle", "bus", "truck"]

@app.route("/analyze", methods=["POST"])
def analyze_traffic():
    if "video" not in request.files:
        return jsonify({"error": "No video file provided"}), 400

    video_file = request.files["video"]

    # Save input video temporarily
    temp_dir = tempfile.mkdtemp()
    input_path = os.path.join(temp_dir, video_file.filename)
    video_file.save(input_path)

    cap = cv2.VideoCapture(input_path)
    if not cap.isOpened():
        return jsonify({"error": "Cannot open video"}), 400

    # Video properties
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    fps = cap.get(cv2.CAP_PROP_FPS)

    if fps == 0 or fps is None:
        fps = 25  # fallback FPS

    # ✅ UNIQUE OUTPUT VIDEO NAME (IMPORTANT)
    video_name = f"processed_{int(time.time())}.mp4"
    output_path = os.path.join("output", video_name)

    fourcc = cv2.VideoWriter_fourcc(*"avc1")
    out = cv2.VideoWriter(output_path, fourcc, fps, (width, height))

    frame_data = []
    frame_limit = 150
    frame_count = 0

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break

        frame_count += 1
        if frame_count > frame_limit:
            break

        results = model(frame, conf=0.5)

        frame_counts = {
            "car": 0,
            "motorcycle": 0,
            "bus": 0,
            "truck": 0
        }

        for box in results[0].boxes:
            class_id = int(box.cls[0])
            class_name = model.names[class_id]
            if class_name in VEHICLE_CLASSES:
                frame_counts[class_name] += 1

        frame_data.append(frame_counts)

        # Draw bounding boxes
        annotated_frame = results[0].plot()
        out.write(annotated_frame)

    cap.release()
    out.release()

    total_frames = len(frame_data)
    if total_frames == 0:
        return jsonify({"error": "No frames processed"}), 500

    avg_counts = {
        "car": round(sum(f["car"] for f in frame_data) / total_frames, 2),
        "motorcycle": round(sum(f["motorcycle"] for f in frame_data) / total_frames, 2),
        "bus": round(sum(f["bus"] for f in frame_data) / total_frames, 2),
        "truck": round(sum(f["truck"] for f in frame_data) / total_frames, 2),
    }

    total_avg_vehicles = round(sum(avg_counts.values()), 2)

    if total_avg_vehicles <= 10:
        density = "LOW"
    elif total_avg_vehicles <= 25:
        density = "MEDIUM"
    else:
        density = "HIGH"

    return jsonify({
        "average_counts": avg_counts,
        "total_average_vehicles": total_avg_vehicles,
        "traffic_density": density,
        "processed_video": video_name
    })


if __name__ == "__main__":
    app.run(debug=True)
