"""Unit-level checks for local dataset paths in the training/evaluation entry points."""
import json
from pathlib import Path
import runpy
import sys
import tempfile
import types
import unittest
from unittest.mock import Mock, patch

ROOT = Path(__file__).resolve().parents[1]


class DatasetEntryPointTests(unittest.TestCase):
    def test_dataset_template_uses_yaml_directory(self):
        config = (ROOT / "app/datasets/traffic/data.yaml").read_text(encoding="utf-8")
        self.assertNotIn("path:", config)
        for split in ("train", "val", "test"):
            self.assertIn("{}: images/{}".format(split, split), config)

    def test_train_passes_absolute_yaml(self):
        with tempfile.TemporaryDirectory() as folder:
            data = Path(folder) / "data.yaml"
            data.write_text("train: images/train\nval: images/val\nnames: [person]\n", encoding="utf-8")
            model = Mock()
            constructor = Mock(return_value=model)
            fake = types.SimpleNamespace(YOLO=constructor)
            args = ["train_traffic.py", "--data", str(data), "--epochs", "1"]
            with patch.dict(sys.modules, {"ultralytics": fake}), patch.object(sys, "argv", args):
                runpy.run_path(str(ROOT / "app/scripts/train_traffic.py"), run_name="__main__")
            constructor.assert_called_once_with("yolov8n.pt")
            self.assertEqual(model.train.call_args[1]["data"], str(data.resolve()))
            self.assertEqual(model.train.call_args[1]["epochs"], 1)

    def test_evaluate_passes_absolute_yaml_and_exports_metrics(self):
        with tempfile.TemporaryDirectory() as folder:
            folder = Path(folder)
            data = folder / "data.yaml"
            data.write_text("train: images/train\nval: images/val\nnames: [person]\n", encoding="utf-8")
            weights = folder / "test.pt"
            weights.write_bytes(b"mock")
            output = folder / "metrics.json"
            model = Mock()
            model.val.return_value = types.SimpleNamespace(
                box=types.SimpleNamespace(map50=.7, map=.5, mp=.8, mr=.6)
            )
            fake = types.SimpleNamespace(YOLO=Mock(return_value=model))
            args = ["evaluate_traffic.py", "--data", str(data), "--weights", str(weights),
                    "--output", str(output)]
            with patch.dict(sys.modules, {"ultralytics": fake}), patch.object(sys, "argv", args):
                runpy.run_path(str(ROOT / "app/scripts/evaluate_traffic.py"), run_name="__main__")
            self.assertEqual(model.val.call_args[1]["data"], str(data.resolve()))
            result = json.loads(output.read_text(encoding="utf-8"))
            self.assertEqual(result["weights"], "test.pt")
            self.assertEqual(result["data"], "data.yaml")
            self.assertEqual(result["box_map50"], .7)
            self.assertEqual(result["box_map50_95"], .5)


if __name__ == "__main__":
    unittest.main()
