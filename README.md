# Road Vision YOLO

[简体中文](README.zh-CN.md) · [User guide](docs/user-guide.md) · [Third-party credits](THIRD_PARTY.md)

**Road Vision YOLO** is a computer vision toolkit for object detection and traffic-scene analysis. It combines a browser-based YOLOv8 ONNX application with a Windows desktop video processing application. The browser uses ONNX Runtime Web to detect objects in selected images; the desktop uses Ultralytics YOLO and OpenCV for video and camera detection, object tracking, motion analysis and local report export.

![Object detection display using simulated model output](docs/synthetic-result.png)

The illustration shows the browser annotation workflow using a simulated output tensor.

## Features

| Browser image detection | Desktop video detection |
| --- | --- |
| Local COCO ONNX model and image selection | Local video or camera input |
| Confidence and IoU controls | Detection, tracking and ROI filtering |
| Class-aware box suppression and coordinate restoration | Relative motion and calibrated speed estimation |
| Annotated PNG download | Annotated video, snapshots and JSON/TXT reports |

Training and evaluation scripts also support independently prepared YOLO datasets.

## Quick start

1. Clone or download the repository.
2. On Windows, run `app/setup_env.bat` to install dependencies.
3. Run `app/start_app.bat` to open the desktop application, or follow the browser model export instructions in the [user guide](docs/user-guide.md).

To serve the browser app after preparing the environment and model, run from the repository root:

```powershell
.\app\.venv\Scripts\python.exe -m http.server 8080 --bind 127.0.0.1
```

Open [http://127.0.0.1:8080/app/](http://127.0.0.1:8080/app/) and use the built-in bilingual **Guide** link.

Full installation, browser and desktop workflows, configuration, training, evaluation and troubleshooting are documented in the [English user guide](docs/user-guide.md) and [Chinese user guide](docs/user-guide.zh-CN.md).

## How it works

```mermaid
flowchart LR
    A[Local image] --> B[ONNX Runtime Web]
    B --> C[Decode boxes and NMS]
    C --> D[Annotated PNG]
    E[Video or camera] --> F[YOLOv8 and OpenCV]
    F --> G[Tracking and motion analysis]
    G --> H[Media and local reports]
```

The browser converts the image into the model's input tensor, applies the model, decodes confidence and boxes, and maps them back to image coordinates. The desktop application processes successive frames, matches detected objects and analyzes motion using optical flow and configurable rules.

## Project layout

| Path | Responsibility |
| --- | --- |
| `app/index.html`, `app/app.js` | Browser detection interface |
| `app/guide.html` | Bilingual in-app user guide |
| `app/detection-core.js` | COCO output decoding, NMS and coordinate restoration |
| `app/traffic_detector.py` | Desktop video and camera workflow |
| `app/configs/`, `app/datasets/` | Detection settings and dataset template |
| `app/scripts/` | Training, evaluation and environment checks |
| `docs/` | User guides and synthetic test images |
| `tests/` | Automated regression tests |

## Verify

```sh
node --test tests/detection.test.cjs
python -m unittest discover -s tests -p "test_*.py"
```

The project is intended for computer vision study and experimentation. Speed, distance and risk estimates depend on calibration and have not been validated for road-safety decisions.

## Credits and data

See [THIRD_PARTY.md](THIRD_PARTY.md) for source projects, model terms and the existing sample video's provenance. Model weights are obtained separately. Selected images and media are processed locally by the application.
