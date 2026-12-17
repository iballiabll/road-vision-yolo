# Road Vision YOLO — User guide

[简体中文](user-guide.zh-CN.md) · [Project overview](../README.md) · [Third-party credits](../THIRD_PARTY.md)

## Choose a workflow

| Workflow | Input | Result |
| --- | --- | --- |
| Browser | Image and exported COCO ONNX model | Object boxes, labels, confidence and PNG download |
| Desktop | Video file or camera | Tracked objects, motion indicators, annotated video, snapshots and reports |
| Train and evaluate | Labeled image dataset | Custom model weights and validation metrics |

## 1. Installation

The desktop application targets Windows 10/11. Python 3.10–3.12 is recommended. A CPU is sufficient for small experiments; supported GPU acceleration depends on the installed PyTorch build. Tkinter is required for the desktop interface.

Download the repository from GitHub (**Code → Download ZIP**) and extract it, or clone it:

```bash
git clone https://github.com/iballiabll/road-vision-yolo.git
cd road-vision-yolo
```

On Windows, run `app/setup_env.bat` to create a virtual environment, install dependencies and check the default model. Run `app/start_app.bat` to launch the desktop application.

For manual installation, open PowerShell at the repository root:

```powershell
cd app
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe scripts\verify_environment.py
```

The initial model download requires network access. Model weights are obtained through Ultralytics. Place a trusted official `yolov8n.pt` inside `app/` for reuse offline. Do not load weights from sources you do not trust.

## 2. Browser image detection

The browser application uses a standard 640 × 640 YOLOv8 COCO model exported as ONNX, with 80 object classes. The Python environment is only needed to export the model and serve the static files.

From the repository root, export the model using the installed Ultralytics command:

```powershell
.\app\.venv\Scripts\yolo.exe export model=app/yolov8n.pt format=onnx imgsz=640 opset=12 dynamic=False simplify=False
.\app\.venv\Scripts\python.exe -m http.server 8080 --bind 127.0.0.1
```

The export command writes `yolov8n.onnx` next to the selected model file. Open [http://127.0.0.1:8080/app/](http://127.0.0.1:8080/app/) in Edge or Chrome and follow these steps.

1. Choose the exported ONNX file under **Local model** and wait for **Model ready**.
2. Select or drag an image (JPG, PNG or WebP recommended).
3. Adjust **Confidence** and **IoU** thresholds if needed.
4. Click **Detect**.
5. Review the object list and annotated image. Use **Download** to save the result.

The app limits models to 100 MB, image files to 20 MB, and decoded images to 24 megapixels. The browser reads selected files locally. ONNX Runtime Web is fetched from a pinned CDN URL and uses WebAssembly. The parser supports standard pre-NMS COCO tensor layouts `[1,84,N]` and `[1,N,84]`. Custom class counts, dynamic input sizes, and end-to-end detection exports require corresponding parser changes.

![Annotated synthetic test example](synthetic-result.png)

This figure illustrates the output UI using a fixed simulated model tensor.

## 3. Desktop video and camera detection

Run the desktop launcher or use the virtual environment from `app/`:

```powershell
.\.venv\Scripts\python.exe traffic_detector.py
```

### Video

1. Select **上传视频 (Open video)** and choose your own video or `sample-road.mp4`.
2. Click **开始检测 (Start detection)**.
3. Inspect the detection view, tracking statistics, motion indicators and risk events.
4. Click **保存截图 (Save snapshot)** while detection is running if needed.
5. Click **停止 (Stop)**, or allow the video to reach its end. Wait for the current detection to finish.
6. Click **生成报告 (Generate report)** after processed frames have been saved.

### Camera

Select **实时摄像头 (Live camera)** to start capture from the configured camera. Use **Stop** to finish. Opening a camera is an explicit action. The default Windows camera index is 0; adjust `input.camera_index` if a different camera is required.

The three display modes are 综合展示 (combined), 车辆感知 (vehicle-oriented), and 行人避险 (pedestrian-oriented). They control presentation of the available metrics and overlays.

### Saved files

The default output directory is `app/outputs/`. The application may produce:

| File pattern | Content |
| --- | --- |
| `video_detection_*.mp4` / `camera_detection_*.mp4` | Annotated frames |
| `capture_*.jpg` / `manual_capture_*.jpg` | Automatic and manual snapshots |
| `detection_report_*.json` / `detection_report_*.txt` | Structured and text reports |

Review any media or report for sensitive content before sharing.

## 4. Configuration and interpretation

Edit `app/configs/traffic_config.json` before launching the desktop application.

| Setting | Purpose |
| --- | --- |
| `model_path` | Trusted detection weights (local paths relative to app or absolute paths) |
| `output_dir` | Local output directory |
| `confidence`, `detection.class_thresholds` | Global and category-specific confidence thresholds |
| `input.camera_index` | Camera selection |
| `tracking.min_confirmed_hits`, `tracking.match_iou` | Track confirmation and overlap matching |
| `roi.enabled`, `roi.points` | Region of interest; points use normalized coordinates |
| `camera.meters_per_pixel` | Spatial scale; default null means uncalibrated |
| `speed.require_calibration` | Require calibration before reporting numeric speed |
| `motion_ai`, `crossing_risk`, `pedestrian_safety` | Motion and experimental risk-analysis settings |

With no calibration, the application reports relative motion indicators. For a fixed camera, a scale can be estimated by dividing the measured real-world length of a reference segment by its pixel length. The resulting scale is only valid near the reference geometry; perspective, camera movement and changing distance limit accuracy. Risk and distance indicators are heuristic and are not validated for real-world driving or safety decisions.

## 5. Custom dataset, training and evaluation

Use images and labels you are authorized to process. Place them in the structure below, with matching filenames for each image and label.

```text
app/datasets/traffic/
  data.yaml
  images/train/road_001.jpg
  images/val/road_002.jpg
  images/test/road_003.jpg
  labels/train/road_001.txt
  labels/val/road_002.txt
  labels/test/road_003.txt
```

Each YOLO label line contains a zero-based class ID and normalized box coordinates:

```text
class_id center_x center_y width height
```

For the included template, IDs 0–8 correspond to person, bicycle, car, motorcycle, bus, truck, traffic light, stop sign and fire hydrant. Keep the order consistent with `app/datasets/traffic/data.yaml`. Use diverse scenes and independent train/validation/test splits. Avoid assigning neighboring frames from the same video to different splits; blur sensitive faces or license plates when appropriate.

From `app/`, run:

```powershell
.\.venv\Scripts\python.exe scripts\train_traffic.py --data datasets/traffic/data.yaml --model yolov8n.pt --epochs 80
.\.venv\Scripts\python.exe scripts\evaluate_traffic.py --data datasets/traffic/data.yaml --weights runs/traffic/yolov8n_traffic/weights/best.pt
```

Weights and training artifacts are saved under `app/runs/`. Evaluation exports precision, recall and mAP metrics to `outputs/evaluation_metrics.json`. To use custom trained weights in the desktop application, update `model_path` and ensure class names match the configured traffic classes. The browser parser is designed for the 80-class COCO model.

[Ultralytics detection dataset format](https://docs.ultralytics.com/datasets/detect/)

## 6. Troubleshooting and tests

| Problem | Check |
| --- | --- |
| Model fails in browser | Export a standard fixed-size COCO detector, verify CDN availability and choose the ONNX file again |
| Desktop model fails | Confirm dependencies and a trusted model file; run the environment checker with `--load-model` |
| Camera does not open | Check camera permissions and selection index |
| No detections | Lower an overly restrictive threshold, check model classes and the desktop ROI |
| Numeric speed unavailable | Calibrate the scene before reporting km/h |
| Output not saved | Check the configured output location, write permissions and available storage |

From the repository root, run the automated output-decoding tests:

```sh
node --test tests/detection.test.cjs
```

The tests check tensor layout, class-aware suppression, coordinate restoration, box clipping and invalid results. Real model accuracy should be evaluated using independent labeled data.
