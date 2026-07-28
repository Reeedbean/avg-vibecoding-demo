## 1. 架构设计
独立 HTML 采用单文件架构：HTML 负责结构，内联 CSS 负责视觉和动效，内联 JavaScript 负责状态机、麦克风检测、Unity 指令桥和本地调试日志。

```mermaid
flowchart TD
  A["单文件 HTML"] --> B["9:16 Web 舞台"]
  A --> C["玩法状态机"]
  A --> D["Unity 指令桥"]
  C --> E["Web 蛋糕/蜡烛表现"]
  C --> F["小人阶段动作"]
  C --> G["摸头/吹气交互"]
  D --> H["window.BirthdayUnityAvatar"]
  D --> I["UnityInstance.SendMessage"]
  D --> J["本地指令日志"]
```

## 2. 技术说明
- 前端：原生 HTML + CSS + JavaScript。
- 构建方式：无构建，浏览器直接打开。
- Unity 通信：优先调用 `window.BirthdayUnityAvatar.dispatch(command)`，其次调用 `window.BirthdayUnityAvatar.applyCommand(payload)`，再降级到 `window.UnityInstance.SendMessage('BirthdayAvatarController', 'ApplyWebCommand', payload)`。
- 本地降级：没有 Unity 时，将指令输出到页面日志和 `console.info`。
- 麦克风：使用 `navigator.mediaDevices.getUserMedia` + `AudioContext` 计算 RMS，检测吹气强度。

## 3. 路由定义
| 路由 | 用途 |
| --- | --- |
| 本地文件打开 | 独立生日互动演示页 |

## 4. API 定义
没有后端 API。

### 4.1 Unity 指令结构
```ts
type UnityAvatarCommand = {
  version: 1;
  kind: 'phase' | 'head_touch' | 'blow_complete' | 'reset';
  phase:
    | 'idle'
    | 'intro'
    | 'pickCake'
    | 'cakeShot'
    | 'candleCloseup'
    | 'blowReady'
    | 'candleOut'
    | 'celebrate';
  animationId: string;
  animationName: string;
  speech?: string;
  loop?: boolean;
  source?: 'microphone' | 'simulate';
  cakeLayer: 'web';
  timestamp: number;
};
```

### 4.2 阶段到 Unity 动作映射
| 阶段/事件 | animationId | 动作含义 |
| --- | --- | --- |
| idle | 60855444484610 | 自然站立，面带微笑看向玩家 |
| intro | 60861619218178 | 对着镜头挥手微笑 |
| pickCake | 60861619216386 | 身体微微前倾看向蛋糕方向 |
| cakeShot | 60855444483330 | 转头看向蛋糕/大屏方向 |
| candleCloseup | 60855444483586 | 前倾期待 |
| blowReady | 60861619217922 | 站立深呼吸 |
| candleOut | 60855444484098 | 身体后仰，惊喜 |
| celebrate | 60855444485378 | 开心跳跃比耶 |
| head_touch | 60855444485634 | 温柔点头挥手 |

## 5. 服务端架构图
不涉及服务端。

## 6. 数据模型
不涉及持久化数据。页面只维护运行时状态：
- `phase`：当前剧情阶段。
- `blowProgress`：吹气进度。
- `headReaction`：摸头对白。
- `isHeadReacting`：摸头动画状态。
- `unityLogs`：本地调试日志。
