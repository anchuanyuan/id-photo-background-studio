# 证件照换底工坊

一个完全跑在浏览器里的证件照抠像换底工具：上传一张正面人像，自动识别人物轮廓，然后切换红底、蓝底、白底或透明底，并直接下载结果。

照片不上传、不经过后端；人像分割、底色合成、尺寸裁剪和导出全部在浏览器内完成。

## 功能

- 浏览器端人像分割，使用本地 MediaPipe Selfie Segmenter 模型与 WASM，不依赖外部接口
- 一键切换红底 / 蓝底 / 白底 / 透明底
- 透明底导出为 PNG，保留 alpha 通道，可直接作为人物抠像素材
- 原图红底检测：沿照片边缘采样判断当前底色，借鉴原业务里的红底校验思路
- 可调识别阈值、边缘羽化、边缘收缩，处理发丝和边缘色带
- 输出尺寸预设：原图比例、一寸 295×413、二寸 413×579
- JPG / PNG 导出，支持拖拽上传、实时预览、模型预热
- 无账号、无接口、无上传、无统计逻辑

## 快速开始

```bash
npm install
npm run dev
```

打开终端提示的地址即可使用。

生产构建：

```bash
npm run build
npm run preview
```

构建产物在 `dist/`，是纯静态文件，可部署到任意静态托管服务。

## 技术栈

- Vue 3 + TypeScript + `<script setup>`
- Vite
- MediaPipe Tasks Vision（本地 wasm + tflite 模型）
- Canvas 2D 像素合成

## 实现原理

1. 用 `ImageSegmenter` 对输入照片做人像分割，得到 0..1 的人像置信度蒙版。
2. 用户切换底色或调整参数时，不重新跑模型，只重新合成 Canvas。
3. 合成阶段按 cover 规则裁切到目标尺寸，对蒙版做双线性采样和羽化。
4. 纯色底：人物像素与背景色按 alpha 混合；透明底：把 alpha 写入 PNG。

模型文件放在 `public/mediapipe/`，随静态站点一起部署。GPU 不可用时自动回退 CPU。

## 目录结构

```text
src/
├── components/          # 上传、底色选择、参数调整、预览、状态组件
├── composables/
│   └── useIdPhoto.ts    # 照片状态、模型调用、渲染调度、下载
├── lib/
│   ├── background.ts    # 底色定义与红底检测
│   ├── compositor.ts    # 蒙版 + 原图 + 底色合成
│   ├── segmenter.ts     # MediaPipe 封装
│   └── vision_bundle.mjs
├── App.vue
└── types.ts
```

## 开源项目调研

| 项目 | 许可 | 适合度 | 说明 |
| --- | --- | --- | --- |
| [google-ai-edge/mediapipe](https://github.com/google-ai-edge/mediapipe) | Apache-2.0 | 本项目采用 | 官方 Selfie Segmenter，浏览器 WASM 可跑，模型小、隐私好，适合证件照人像换底 |
| [imgly/background-removal-js](https://github.com/imgly/background-removal-js) | AGPL-3.0 | 高质量备选 | 纯浏览器 AI 抠图，效果更强，但模型和许可约束更重 |
| [huggingface/transformers.js](https://github.com/huggingface/transformers.js) | Apache-2.0 | 高质量备选 | 在浏览器跑 ONNX 模型，可接 RMBG 类模型，体积更大 |
| [danielgatis/rembg](https://github.com/danielgatis/rembg) | MIT | 服务端参考 | 高质量通用抠图工具，通常作为服务端或本地 Python 工具使用 |
| [zhbhun/rmbg](https://github.com/zhbhun/rmbg) | MIT | 本地工具参考 | 多平台本地背景移除工具，适合做批量处理 |
| [Volcomix/virtual-background](https://github.com/Volcomix/virtual-background) | Apache-2.0 | 效果参考 | 浏览器端 MediaPipe Selfie Segmentation 虚拟背景示例 |

结论：对“证件照人像 + 红/蓝/白/透明底 + 纯前端 + 低部署成本”这个场景，MediaPipe Selfie Segmenter 是最直接的选择；如果要处理复杂背景、多人或更细的发丝，可以再评估 IMG.LY 或 RMBG 类模型。

## 已知限制

- Selfie Segmenter 面向单人自拍/半身人像，复杂场景和多人照片的精细度有限。
- 透明底必须导出 PNG；JPG 不支持 alpha。
- 模型首次加载约 10MB，来自本地静态资源，之后由浏览器缓存。

## 许可与素材说明

项目代码采用 MIT License。随项目分发的 MediaPipe WASM 与 `selfie_segmenter.tflite` 来自 Google MediaPipe，遵循 Apache-2.0 License；这里只做本地打包，方便离线部署。
