# Road Vision YOLO

[English](README.md) · [来源及致谢](THIRD_PARTY.md)

**Road Vision YOLO** 是一款基于 YOLOv8 的目标检测与道路场景分析工具。网页版通过 ONNX Runtime Web 在浏览器内进行图片目标检测；桌面版使用 Ultralytics 与 OpenCV 处理视频和摄像头画面，支持跨帧目标跟踪、相对运动分析和检测报告导出，并提供自定义交通数据集的训练及评估工具。

## 功能

- 浏览器选择本地 YOLOv8 COCO ONNX 模型和图片，直接在浏览器推理。
- 支持置信度、IoU 阈值调整，按类别非极大抑制、边界裁剪、标注图下载。
- 桌面端支持车辆、行人及部分道路目标检测、多目标跟踪、ROI、相对运动分析和本地检测报告。
- 提供交通数据集训练和评估脚本。

## 网页版使用

先使用 Ultralytics 准备官方 COCO 模型。

```sh
python -m pip install "ultralytics>=8.3.100,<9"
yolo export model=yolov8n.pt format=onnx imgsz=640 opset=12 dynamic=False simplify=False
```

在仓库根目录启动静态服务。

```sh
python -m http.server 8080
```

打开 http://127.0.0.1:8080/app/，选择导出的 `yolov8n.onnx` 和待检测图像，再点击「开始检测」。ONNX Runtime Web 运行库从固定版本 CDN 加载，实际图片与模型由浏览器本地处理。支持标准 COCO 84 通道输出的两种排列，自定义类别模型需调整解析和标签。

![人工生成的交通测试图](docs/synthetic-input.png)

上图是专门制作的合成输入图。

![浏览器模拟模型输出](docs/synthetic-result.png)

标注图由浏览器集成测试给定的模拟模型张量生成，置信度为测试设定值。

## 桌面版使用

进入原项目目录并安装依赖。

```powershell
cd "app"
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe scripts\verify_environment.py
.\.venv\Scripts\python.exe traffic_detector.py
```

Windows 用户也可以运行 `app/setup_env.bat` 安装依赖，再运行 `app/start_app.bat` 启动应用。默认权重通过 Ultralytics 获取，也可将可信的官方 `yolov8n.pt` 放在项目文件夹。可选取本地视频、原项目的 `sample-road.mp4` 示例视频，也可以主动打开摄像头。检测报告和标注截图在所配置的目录本地保存。

## 自定义训练与评估

准备自己有权使用的交通场景图片与 YOLO 格式标注数据，编辑 `datasets/traffic/data.yaml` 后运行。

```sh
python scripts/train_traffic.py --data datasets/traffic/data.yaml --model yolov8n.pt
python scripts/evaluate_traffic.py --weights runs/traffic/yolov8n_traffic/weights/best.pt
```

桌面端车速估算需要校准相机与实际尺度，检测、距离、运动与风险分析均为实验性辅助数据，不能用于实际驾驶或道路安全决策。

## 项目结构

| 路径 | 用途 |
| --- | --- |
| `app/index.html` 和 `app/app.js` | 网页图片检测界面 |
| `app/detection-core.js` | COCO 输出解析、非极大值抑制及坐标还原 |
| `app/traffic_detector.py` | 桌面视频检测、目标跟踪和报告导出 |
| `app/configs/` 和 `app/datasets/` | 检测配置与数据集格式 |
| `app/scripts/` | 训练、评估与环境检查 |
| `docs/` | 合成测试图和标注演示 |
| `tests/` | JavaScript 自动化回归测试 |

## 测试

```sh
node --test tests/detection.test.cjs
```

测试覆盖两种 COCO 输出维度、不同类别重叠框保留、坐标还原与裁剪、无效输出以及 IoU。桌面端 Python 源码进行了语法检查。实际检测效果取决于模型、输入图像和标定。

## 来源与隐私

模型及第三方依赖请见[来源与致谢](THIRD_PARTY.md)。新版排除权重、个人检测素材、数据集及运行结果等新文件。按原项目作者要求保留仓库已有道路示例视频。
