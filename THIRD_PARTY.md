# Third-party sources · 来源与致谢

| Technology / 项目 | Role / 用途 | Upstream terms / 上游许可 |
| --- | --- | --- |
| [Ultralytics YOLO](https://github.com/ultralytics/ultralytics) | YOLOv8 architecture, pretrained COCO weights and Python inference / YOLOv8 架构、预训练权重与推理 | [AGPL-3.0 or Enterprise](https://www.ultralytics.com/license) |
| [COCO](https://cocodataset.org/) | Standard object-category names used by pretrained YOLOv8 / COCO 类别名与模型训练数据体系 | [Dataset terms](https://cocodataset.org/#termsofuse) |
| [ONNX Runtime](https://github.com/microsoft/onnxruntime) | Browser inference / 浏览器模型推理 | MIT |
| [OpenCV](https://github.com/opencv/opencv) | Video input and image processing / 视频读取与图像处理 | Apache-2.0 |
| [PyTorch](https://github.com/pytorch/pytorch) | Model backend / 模型计算后端 | BSD-3-Clause |
| [NumPy](https://github.com/numpy/numpy) | Numerical calculations / 数值计算 | BSD-3-Clause |
| [Pillow](https://github.com/python-pillow/Pillow) | Desktop image rendering / 桌面图像渲染 | HPND |
| [Matplotlib](https://github.com/matplotlib/matplotlib) | Desktop charts / 桌面统计图表 | Matplotlib license |

The browser demo previously loaded a converted ONNX model from the [schwenk/yolov8-demo](https://huggingface.co/spaces/schwenk/yolov8-demo) Hugging Face space. The updated workflow uses locally selected models exported using official tools. / 原网页曾引用该 Hugging Face Space 的转换模型，本版使用用户自行通过官方工具导出的本地模型。

The upstream libraries and models are governed by their own terms. Ensure any redistribution or deployment complies with applicable licenses, including model licensing. / 第三方库及模型遵循各自许可，分发或部署应遵守对应条款。

## Included media · 媒体文件

- `docs/synthetic-input.png`: original synthetic test illustration for this release / 本次制作的合成测试图。
- `docs/synthetic-result.png`: browser-produced annotation using mock detection tensors / 浏览器使用模拟检测张量绘制的标注测试图。
- `YOLOv8-main - 副本/road1.mp4`: historical example video retained at the project owner's request. Original source and redistribution license are not recorded in the available project files. / 按项目作者要求保留的历史示例视频，现有项目文件未记录原始出处与转载许可。
- `yolov8n.pt`: previously bundled weights are removed from the current release. Obtain official weights from Ultralytics. / 当前版本取消直接分发原仓库预训练权重，请通过 Ultralytics 官方途径取得。
