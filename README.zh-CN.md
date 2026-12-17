# Road Vision YOLO

[English](README.md) · [使用说明](docs/user-guide.zh-CN.md) · [来源与致谢](THIRD_PARTY.md)

**Road Vision YOLO** 是基于 YOLOv8 的目标检测与道路场景分析工具。网页版通过 ONNX Runtime Web 对选取的图片运行目标检测；Windows 桌面版使用 Ultralytics YOLO 与 OpenCV 完成视频及摄像头目标检测、多目标跟踪、运动分析和本地报告导出。

![模拟模型输出的目标检测标注](docs/synthetic-result.png)

上图使用模拟模型张量展示网页标注流程。

## 主要功能

| 网页图片检测 | 桌面视频检测 |
| --- | --- |
| 选择本地 COCO ONNX 模型及图片 | 支持本地视频和摄像头 |
| 调整置信度与 IoU | 目标检测、跟踪与 ROI 过滤 |
| 按类别框过滤与坐标还原 | 相对运动分析和标定速度估算 |
| 生成并下载 PNG 标注图 | 导出标注视频、截图和 JSON/TXT 报告 |

提供 YOLO 数据集训练和评估脚本，支持自行准备的合法标注数据。

## 快速开始

1. 克隆或下载仓库。
2. Windows 用户运行 `app/setup_env.bat` 安装依赖。
3. 运行 `app/start_app.bat` 启动桌面应用，或者按照[使用说明](docs/user-guide.zh-CN.md)导出网页所需模型。

准备好模型及环境后，在仓库根目录运行以下命令启动网页。

```powershell
.\app\.venv\Scripts\python.exe -m http.server 8080 --bind 127.0.0.1
```

打开 [http://127.0.0.1:8080/app/](http://127.0.0.1:8080/app/)，点击页面上的「使用说明 / Guide」查看中英文帮助。

完整安装、网页与桌面使用流程、配置、数据集训练、评估及故障排查见[中文使用说明](docs/user-guide.zh-CN.md)和[英文使用说明](docs/user-guide.md)。

## 实现原理

```mermaid
flowchart LR
    A[本地图片] --> B[ONNX Runtime Web]
    B --> C[目标框解析与 NMS]
    C --> D[PNG 标注图]
    E[视频或摄像头] --> F[YOLOv8 与 OpenCV]
    F --> G[多目标跟踪和运动分析]
    G --> H[标注视频及本地报告]
```

网页端将图片预处理为模型输入张量，对输出置信度和目标框进行解析、筛选及坐标还原。桌面端连续读取视频帧，匹配检测目标，并通过光流和配置规则分析运动状态。

## 项目结构

| 路径 | 用途 |
| --- | --- |
| `app/index.html`、`app/app.js` | 网页检测界面 |
| `app/guide.html` | 网页中英文使用说明 |
| `app/detection-core.js` | COCO 输出解析、NMS 和坐标还原 |
| `app/traffic_detector.py` | 桌面视频及摄像头检测 |
| `app/configs/`、`app/datasets/` | 检测配置及数据集模板 |
| `app/scripts/` | 训练、评估与环境验证 |
| `docs/` | 使用文档及合成测试图 |
| `tests/` | 自动化回归测试 |

## 测试

```sh
node --test tests/detection.test.cjs
python -m unittest discover -s tests -p "test_*.py"
```

本项目用于计算机视觉学习与实验。车速、距离与风险估计依赖准确标定，未经真实道路安全场景验证。

## 来源与数据

[来源与致谢](THIRD_PARTY.md)列明第三方项目、模型许可与示例视频说明。模型权重单独获取，所选择的图像及媒体在本地处理。
