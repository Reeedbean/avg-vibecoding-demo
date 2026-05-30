# 3D AVG Vibecoding · 方案 Demo

抖音端 3D 文字游戏 (AVG) 创作产品方案。基于 **Unity 3D 引擎** 运行时，创作者用一句话即可生成可玩的 3D 剧情作品。

## 在线预览

打开 `index.html` 进入总览页，包含 5 个 Demo：

| 文件 | 内容 |
|---|---|
| [walkthrough.html](./walkthrough.html) | 创作者视角 13 阶段全流程推演（含产物清单 / IR 示例） |
| [agent-framework.html](./agent-framework.html) | 11 张 Mermaid 图：多 Agent 架构 + 各 Subagent 内部 + 时序 |
| [flow-prototype.html](./flow-prototype.html) | 8 屏 9:16 手机端业务流程原型 |
| [editor-prototype.html](./editor-prototype.html) | 手机端竖屏编辑器交互原型 |
| [editor-detail.html](./editor-detail.html) | 编辑器局部细节版 |

源文件：[agent-framework.mmd](./agent-framework.mmd)（Mermaid 源）

## 本地预览

```bash
python3 -m http.server 5179
# 访问 http://localhost:5179/
```

## 关键设计

- **Unity Runtime** 在端上解释 IR（StoryGraph + SceneGraph + ShotList + PerformanceTrack）
- **Director Agent** 编排 Story / Scene / Camera / Asset / Animation / Patch / QA 七个 Subagent
- 创作期：**首次生成** 走完整 DAG；编辑期：**Patch Agent** 走增量 JSON Patch
- 端：**抖音小游戏（WebGL）** 播放；编辑器走 H5（性能与限制差异）
