# PIA 项目 Aiden CLI 使用指南 (pia-agents.md)

本文档描述了在 Aiden CLI 环境下，Agent 应如何识别并调用 PIA 相关的 Skill 来解决用户问题。请根据用户输入的特征选择最合适的 Skill。

## 1. 构建语法检测报错处理 (`pia-check-syntax`)

*   **适用场景**：
  *   构建过程中出现语法不兼容报错（`[Check Syntax]`）。
  *   错误信息提示 `node_modules` 中的包包含不兼容的语法（如 `const`, `let`, `=>` 等 ES6+ 语法）。
*   **触发条件**：
  *   用户提供的构建日志包含 `[Check Syntax]` 关键词。
  *   用户明确询问关于语法兼容性或 `source.include` 配置的问题。
*   **核心能力**：
  *   定位导致报错的具体第三方包。
  *   提供 `source.include` 配置建议，将不兼容包纳入编译。
  *   **注意**：优先推荐 `source.include`，严禁主动推荐 `exclude` 或降级 `browserslist`。

## 2. 本地开发与工程问题处理 (`pia-dev-analysis`)

*   **适用场景**：
    *   需要在本地 PIA 项目中开发新需求、调整功能或修复代码问题。
    *   用户询问关于当前 PIA 项目的配置或实现细节。
*   **触发条件**：
    *   当前工作目录识别为 PIA 工程（存在 `pia.config.ts` 或 `pia.config.js`）。
    *   用户明确要求修改代码或调试本地问题。
*   **核心能力**：
    *   识别本地环境与依赖。
    *   结合 WebFramework 知识库检索 PIA 开发规范。
    *   提供代码修改建议或直接执行修改。

## 3. ALog 日志分析 (`pia-alog-analysis`)

*   **适用场景**：
    *   排查线上 PIA 页面运行问题，用户提供了 Slardar ALog 链接。
*   **触发条件**：
    *   用户输入包含 `https://slardar.bytedance.net/node/app_detail` 开头的 URL。
*   **核心能力**：
    *   自动调用 `get_slardar_alogs` 获取日志。
    *   按 sessionId 分组分析运行状态（Prefetch/SSR/Snapshot 命中情况）。
    *   分析性能指标（PBT, FR2, FR3）并生成可视化报告。
    *   **注意**：对于 PIA 相关的线上日志分析，**必须优先使用此 Skill** 而非通用工具。

## 4. SSR 服务端日志分析 (`pia-ssr-log-analysis`)

*   **适用场景**：
    *   专门针对 SSR（服务端渲染）失败、超时或异常的根因定位。
    *   用户提供了 Argos 平台的 `logId`。
*   **触发条件**：
    *   用户输入包含 `logId`。
    *   用户明确要求分析 SSR 日志或服务端日志。
    *   在 ALog 分析过程中发现 `PIA_SERVER_LOG_ID` 时也可关联调用。
*   **核心能力**：
    *   调用 `get_server_log` 获取服务端详细日志。
    *   分析渲染结果、耗时链路及异常堆栈。
    *   结合知识库给出针对 SSR 的修复建议。

---

**总结**：Agent 在收到用户指令时，应首先判断是否符合上述 Skill 的触发条件。如果符合，请直接调用对应的 Skill 进行处理，以确保分析的专业性和准确性。
