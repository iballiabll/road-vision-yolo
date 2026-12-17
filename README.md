# Road Vision YOLO

[简体中文](README.zh-CN.md) · [Credits / 来源与致谢](THIRD_PARTY.md)

**Road Vision YOLO** is a computer vision toolkit for object detection and traffic-scene analysis. Its browser application runs YOLOv8 inference through ONNX Runtime Web on selected images. Its Python desktop application processes video or camera frames with Ultralytics and OpenCV, follows objects across frames, estimates motion, and exports annotated media and structured reports. Training and evaluation tools support authorized custom datasets.

## Highlights

- Browser-side image inference with a user-selected YOLOv8 COCO ONNX model. Images and model files are read locally.
- Confidence and IoU thresholds, class-aware non-maximum suppression, coordinate clipping and downloadable annotated images.
- Desktop detection of vehicles, pedestrians and selected traffic classes, with tracking, ROI settings, relative motion analysis and local reports.
- Configurable training and validation scripts for a user-prepared labeled dataset.

## Browser demo

Install Node.js or Python and run a static web server in the project directory. The browser frontend loads the ONNX Runtime Web library from a pinned CDN URL; the image and model are processed in the browser.

First prepare an official YOLOv8 COCO model in a Python environment with Ultralytics installed:

```sh
python -m pip install "ultralytics>=8.3.100,<9"
yolo export model=yolov8n.pt format=onnx imgsz=640 opset=12 dynamic=False simplify=False
```

Then run:

```sh
python -m http.server 8080
```

Open http://127.0.0.1:8080/app/ and choose the exported `yolov8n.onnx` and an image. Click **Detect**. The parser supports standard 84-channel COCO outputs in either orientation. Custom class counts require adapting the parser and labels.

![Synthetic traffic image](docs/synthetic-input.png)

The illustration is an original synthetic input fixture.

![Browser output from simulated model tensor](docs/synthetic-result.png)

The annotated image was produced by the browser integration test using a simulated output tensor; the confidence values are test inputs.

## Desktop application

Open the `app/` directory and create a Python environment.

```powershell
cd "app"
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe scripts\verify_environment.py
.\.venv\Scripts\python.exe traffic_detector.py
```

On Windows, `app/setup_env.bat` installs dependencies and `app/start_app.bat` opens the desktop application. The default model is obtained by Ultralytics. You can also place an official, trusted `yolov8n.pt` in the same project folder. Select your own video, the existing `sample-road.mp4` example or explicitly open the camera. Output reports and captures are saved locally under the configured output directory. Camera operation requires user selection.

## Train and evaluate

Provide your authorized images and YOLO format labels under the dataset directories, edit `datasets/traffic/data.yaml`, and run:

```sh
python scripts/train_traffic.py --data datasets/traffic/data.yaml --model yolov8n.pt
python scripts/evaluate_traffic.py --weights runs/traffic/yolov8n_traffic/weights/best.pt
```

For the desktop application, speed estimates require camera and scale calibration. Detection, distance, motion and risk outputs are experimental and should not be relied on for road safety or driving decisions.

## Project structure

| Path | Responsibility |
| --- | --- |
| `app/index.html` and `app/app.js` | Browser image detection interface |
| `app/detection-core.js` | COCO tensor decoding, NMS and coordinate restoration |
| `app/traffic_detector.py` | Desktop video and camera processing, tracking and reports |
| `app/configs/` and `app/datasets/` | Detector settings and dataset schema |
| `app/scripts/` | Training, evaluation and environment checks |
| `docs/` | Synthetic test input and annotated preview |
| `tests/` | Automated JavaScript regression tests |

## Verify

```sh
node --test tests/detection.test.cjs
```

The automated test suite checks COCO tensor layouts, class-aware overlapping boxes, letterbox inversion and boundary clipping, invalid output rejection and IoU. The Windows desktop Python files also undergo syntax checking. Full model accuracy depends on the weights, input data and calibration.

## Source and privacy

See [THIRD_PARTY.md](THIRD_PARTY.md) for model and library credits and the status of the legacy example video. Model files, newly captured media, datasets and reports are excluded from new commits by the ignore rules. The public repository retains the pre-existing road video at the owner's request.
