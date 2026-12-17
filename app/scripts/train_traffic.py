"""Train a traffic-scene YOLO model for Road Vision YOLO."""

import argparse
from pathlib import Path

from ultralytics import YOLO


def parse_args():
    parser = argparse.ArgumentParser(description="Train traffic detection model.")
    parser.add_argument("--data", default="datasets/traffic/data.yaml", help="YOLO dataset yaml path.")
    parser.add_argument("--model", default="yolov8n.pt", help="Base model or checkpoint.")
    parser.add_argument("--epochs", type=int, default=80)
    parser.add_argument("--imgsz", type=int, default=640)
    parser.add_argument("--batch", type=int, default=16)
    parser.add_argument("--project", default="runs/traffic")
    parser.add_argument("--name", default="yolov8n_traffic")
    parser.add_argument("--device", default=None, help="Examples: cpu, 0, 0,1")
    return parser.parse_args()


def main():
    args = parse_args()
    data_path = Path(args.data).resolve()
    if not data_path.exists():
        raise FileNotFoundError(f"Dataset config not found: {data_path}")

    model = YOLO(args.model)
    model.train(
        data=str(data_path),
        epochs=args.epochs,
        imgsz=args.imgsz,
        batch=args.batch,
        project=args.project,
        name=args.name,
        device=args.device
    )


if __name__ == "__main__":
    main()
