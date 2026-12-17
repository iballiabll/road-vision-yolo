# Road Vision YOLO — 使用说明

[English](user-guide.md) · [项目介绍](../README.zh-CN.md) · [来源与致谢](../THIRD_PARTY.md)

## 选择使用方式

| 方式 | 输入 | 输出 |
| --- | --- | --- |
| 网页检测 | 图片和导出的 COCO ONNX 模型 | 目标框、类别、置信度和 PNG 标注图 |
| 桌面检测 | 视频文件或摄像头 | 多目标跟踪、运动指标、标注视频、截图和报告 |
| 训练与评估 | 已标注的图像数据集 | 自定义模型权重和验证指标 |

## 1. 安装

桌面程序适用于 Windows 10/11，推荐 Python 3.10–3.12。CPU 可以完成小规模实验，GPU 加速取决于安装的 PyTorch 版本。桌面界面需要 Tkinter。

在 GitHub 点击 **Code → Download ZIP** 下载并解压，也可以通过 Git 克隆项目。

```bash
git clone https://github.com/iballiabll/road-vision-yolo.git
cd road-vision-yolo
```

Windows 用户运行 `app/setup_env.bat` 可创建虚拟环境、安装依赖并检查默认模型，再运行 `app/start_app.bat` 启动桌面程序。

手动安装时，在仓库根目录打开 PowerShell：

```powershell
cd app
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe scripts\verify_environment.py
```

首次取得模型需要网络，由 Ultralytics 获取默认权重。也可将可信的官方 `yolov8n.pt` 放入 `app/` 目录供后续离线使用。请勿加载来源不可信的模型。

## 2. 网页图片检测

网页版使用标准 640 × 640、80 类 COCO 的 YOLOv8 ONNX 模型。Python 环境用于导出模型和启动静态文件服务。

在仓库根目录运行已安装的 Ultralytics 导出命令：

```powershell
.\app\.venv\Scripts\yolo.exe export model=app/yolov8n.pt format=onnx imgsz=640 opset=12 dynamic=False simplify=False
.\app\.venv\Scripts\python.exe -m http.server 8080 --bind 127.0.0.1
```

导出的 `yolov8n.onnx` 位于所选权重所在目录。使用 Edge 或 Chrome 打开 [http://127.0.0.1:8080/app/](http://127.0.0.1:8080/app/)。

1. 在「本地模型」选择导出的 ONNX 文件，等待模型加载完成。
2. 点击选择或拖入图片，建议使用 JPG、PNG 或 WebP。
3. 根据需要调整置信度和 IoU 阈值。
4. 点击「开始检测」。
5. 查看目标列表与标注图，点击「下载」保存结果。

模型大小限制为 100 MB，图片文件限制为 20 MB，解码后像素数量限制为 2400 万。模型和图片均在当前浏览器内读取。ONNX Runtime Web 从固定版本 CDN 加载，并使用 WebAssembly 运行。支持标准 COCO 输出 `[1,84,N]` 和 `[1,N,84]`。自定义类别数量、动态尺寸或端到端导出模型需相应修改解析逻辑。

![模拟模型输出的标注图](synthetic-result.png)

该图采用固定模拟模型张量生成，用于展示输出界面。

## 3. 桌面视频及摄像头检测

运行桌面启动脚本，或在 `app/` 目录中执行：

```powershell
.\.venv\Scripts\python.exe traffic_detector.py
```

### 视频检测

1. 点击「上传视频」，选择自有视频或示例 `sample-road.mp4`。
2. 点击「开始检测」。
3. 观察检测画面、目标跟踪数据、运动指标及风险事件。
4. 检测期间可点击「保存截图」。
5. 点击「停止」或等待视频播放结束，待检测线程退出。
6. 有已处理画面时，点击「生成报告」保存结果。

### 摄像头检测

点击「实时摄像头」打开配置的摄像头，点击「停止」结束。程序仅在主动选择摄像头功能后启动实时采集。Windows 默认摄像头编号为 0，如需切换，请修改 `input.camera_index`。

「综合展示」「车辆感知」「行人避险」三种模式用于切换界面上重点呈现的指标与标注内容。

### 保存文件

默认输出目录为 `app/outputs/`，可能生成以下文件：

| 文件名格式 | 内容 |
| --- | --- |
| `video_detection_*.mp4` / `camera_detection_*.mp4` | 标注视频 |
| `capture_*.jpg` / `manual_capture_*.jpg` | 自动与手动截图 |
| `detection_report_*.json` / `detection_report_*.txt` | 结构化与文本报告 |

分享视频、截图或报告前请检查其中的敏感内容。

## 4. 配置与指标解释

在启动桌面应用前修改 `app/configs/traffic_config.json`。

| 配置项 | 用途 |
| --- | --- |
| `model_path` | 可信检测权重，支持相对 app 目录或绝对路径 |
| `output_dir` | 本地输出文件夹 |
| `confidence`、`detection.class_thresholds` | 全局和各类别置信度阈值 |
| `input.camera_index` | 摄像头选择 |
| `tracking.min_confirmed_hits`、`tracking.match_iou` | 轨迹确认与重叠匹配 |
| `roi.enabled`、`roi.points` | 感兴趣区域，坐标使用归一化数值 |
| `camera.meters_per_pixel` | 空间尺度，默认为 null，表示未标定 |
| `speed.require_calibration` | 是否在标定后才显示数值速度 |
| `motion_ai`、`crossing_risk`、`pedestrian_safety` | 运动分析和实验性风险规则 |

没有标定时，程序显示相对运动指标。固定机位可用参考线段实际长度除以对应图像的像素长度来估算空间尺度，但该尺度只适用于对应参考区域，透视关系、距离变化和相机运动都会影响准确性。距离及风险提示是启发式分析结果，未经验证不能用于真实驾驶或道路安全决策。

## 5. 自定义数据集、训练及评估

使用有权处理的图片与标注数据，按下列结构放置，并保持图片与标签文件同名。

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

每行 YOLO 标签由从 0 开始的类别编号及归一化目标框坐标组成：

```text
class_id center_x center_y width height
```

项目模板中的编号 0–8 依次为行人、自行车、小汽车、摩托车、公交车、卡车、交通灯、停车标志及消防栓，应与 `app/datasets/traffic/data.yaml` 一致。建议包含多天气、多视角、多遮挡的样本，独立划分训练、验证及测试集，避免同一段视频的连续帧分散到不同集合。必要时对车牌、人脸等信息脱敏。

进入 `app/` 目录运行：

```powershell
.\.venv\Scripts\python.exe scripts\train_traffic.py --data datasets/traffic/data.yaml --model yolov8n.pt --epochs 80
.\.venv\Scripts\python.exe scripts\evaluate_traffic.py --data datasets/traffic/data.yaml --weights runs/traffic/yolov8n_traffic/weights/best.pt
```

模型权重和训练产物保存在 `app/runs/`，评估将精确率、召回率及 mAP 等指标输出至 `outputs/evaluation_metrics.json`。若在桌面端使用自定义训练模型，请修改 `model_path`，并确保模型类别名与检测配置一致。网页版解析逻辑针对 80 类 COCO 模型。

[Ultralytics 官方检测数据集格式](https://docs.ultralytics.com/datasets/detect/)

## 6. 常见问题与测试

| 问题 | 排查方式 |
| --- | --- |
| 网页模型加载失败 | 检查是否为标准固定尺寸 COCO 导出模型、CDN 是否可用，并重新选择 ONNX 文件 |
| 桌面模型加载失败 | 检查依赖及可信权重，运行带 `--load-model` 的环境检查脚本 |
| 摄像头无法打开 | 检查权限及摄像头编号 |
| 未检测到目标 | 检查置信度阈值、模型类型和桌面 ROI 设置 |
| 未显示数值速度 | 需要对场景空间尺度进行标定 |
| 无法保存结果 | 检查输出目录、写入权限及磁盘空间 |

在仓库根目录执行自动化输出解析测试：

```sh
node --test tests/detection.test.cjs
```

测试覆盖张量布局、按类别抑制、坐标还原、目标框裁剪和无效结果处理。实际模型精度应使用独立的标注数据评估。
