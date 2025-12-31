from ultralytics import YOLO
import cv2
import os

# Load YOLOv8 model
model = YOLO("yolov8n.pt")

video_path = "videos/traffic.mp4"

if not os.path.exists(video_path):
    print("❌ Video file not found.")
    exit()

cap = cv2.VideoCapture(video_path)

if not cap.isOpened():
    print("❌ Cannot open video.")
    exit()

# Vehicle classes to consider
vehicle_classes = ["car", "motorcycle", "bus", "truck"]

# Lists to store per-frame counts
frame_data = []

frame_limit = 150  # ~5 seconds for 30 FPS
frame_count = 0

print("✅ Starting corrected vehicle counting...")

while cap.isOpened():
    ret, frame = cap.read()
    if not ret:
        break

    frame_count += 1
    if frame_count > frame_limit:
        break

    # Run YOLO
    results = model(frame, conf=0.5)  # confidence threshold

    # Count vehicles in this frame
    frame_counts = {
        "car": 0,
        "motorcycle": 0,
        "bus": 0,
        "truck": 0
    }

    for box in results[0].boxes:
        class_id = int(box.cls[0])
        class_name = model.names[class_id]

        if class_name in vehicle_classes:
            frame_counts[class_name] += 1

    frame_data.append(frame_counts)

    # Draw detections
    annotated_frame = results[0].plot()

    # Show per-frame counts
    y = 30
    for v, c in frame_counts.items():
        cv2.putText(
            annotated_frame,
            f"{v}: {c}",
            (10, y),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.7,
            (0, 255, 0),
            2
        )
        y += 30

    cv2.imshow("Vehicle Detection (Corrected Counting)", annotated_frame)

    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()

# ---- POST PROCESSING ----

total_frames = len(frame_data)

avg_counts = {
    "car": sum(f["car"] for f in frame_data) / total_frames,
    "motorcycle": sum(f["motorcycle"] for f in frame_data) / total_frames,
    "bus": sum(f["bus"] for f in frame_data) / total_frames,
    "truck": sum(f["truck"] for f in frame_data) / total_frames,
}

total_avg_vehicles = sum(avg_counts.values())

# Traffic density logic
if total_avg_vehicles <= 10:
    density = "LOW"
elif total_avg_vehicles <= 25:
    density = "MEDIUM"
else:
    density = "HIGH"

print("\n=== AVERAGE VEHICLE COUNT PER FRAME ===")
for v, c in avg_counts.items():
    print(f"{v}: {c:.2f}")

print(f"\nTotal Average Vehicles: {total_avg_vehicles:.2f}")
print(f"Traffic Density: {density}")

print("✅ Corrected vehicle counting completed.")
