# IrisGreen

[English](README.md) · **简体中文**

## AI 在忙，你不必守着。

**让 Agent 的重要消息，走出聊天窗口。**

IrisGreen 把进展、结果和待确认事项，投到你眼前的实体表面。少一次切回窗口，多一分专注。

**[购买 IrisGreen 投影器 →](https://irisarworld.com/irisgreen/?utm_source=github&utm_medium=readme&utm_campaign=irisgreen-agent-signal)** · [查看 Agent 接入](#你的-agent也能接入) · [没有设备？先试模拟器](#先体验再接入)

## 重要的一句，抬头就看见。

<table>
  <tr>
    <th>Cursor</th>
    <th>OpenAI Codex</th>
    <th>DeepSeek Harness</th>
  </tr>
  <tr>
    <td><img src="docs/images/irisgreen-agent-experience.png" width="280" alt="Cursor AI 润色示意：绿色投影通知推文草稿已完成。"></td>
    <td><img src="docs/images/irisgreen-openai-codex.png" width="280" alt="OpenAI Codex AI 润色示意：绿色投影通知修复就绪、测试通过，等待用户审阅改动。"></td>
    <td><img src="docs/images/irisgreen-deepseek-harness.png" width="280" alt="DeepSeek Harness AI 润色示意：绿色投影通知发现问题、已准备更安全的方案，等待用户确认。"></td>
  </tr>
</table>

- **少一点查看** — 进展一眼可见，不必反复翻日志。
- **少一点等待** — 结果就绪的消息，来到眼前。
- **决定权仍在你** — 需要确认时提醒你，操作回到原客户端。

不是另一块工作屏幕，是 Agent 给你的一个信号。

## 用 Edge 刷 X，划词翻译抬头就看。

**英文留在屏幕上，中英对照投到眼前。**

在 Microsoft Edge 浏览 X（Twitter）时，选中英文单词、短语或一句短句，IrisGreen 就能把原文与中文译文一起投射出来。不必切换翻译窗口，继续读你的时间线。

<img src="docs/images/irisgreen-edge-x-translation.png" width="480" alt="AI 效果示意：Edge 浏览 X 时选中 Stay curious.，IrisGreen 在纸箱上投射英文原文与中文译文「保持好奇。」。">

*AI 生成效果示意，非真机验收照片。*

需加载 [Page Glance 浏览器扩展](extensions/page-glance)、配置接收器令牌并启用划词翻译，实体投射还需启用接收器的设备输出。当前支持短文本译成中文，不是整页翻译或中英双向互译；接入细节见 [IGASP 说明](docs/igasp.md)。

## 你的 Agent，也能接入

**GitHub Copilot · Cursor · OpenAI Codex · DeepSeek Harness · 腾讯 WorkBuddy · Kimi Work**

已提供 6 家厂商／生态的接入路径，各客户端支持与验证范围不同。

<details>
<summary>查看接入方式与真机验证进展</summary>

| 厂商／生态 | Agent 客户端 | 当前接入与验证情况 |
|---|---|---|
| **GitHub / Microsoft** | **GitHub Copilot** | VS Code 内的设备 MCP 投射已真机验证；`irisgreen-status` 上报工具也已在会话内调用并获接收。后者对应卡片的目视确认仍待补充。 |
| **Cursor / Anysphere** | **Cursor** | 设备 MCP 投射已真机验证，并有本页实拍；提供 `irisgreen-status` 自动配置，状态上报链路的客户端内验收另行记录。 |
| **OpenAI** | **Codex** | 提供 CLI、IDE 扩展和桌面端共用的 MCP 配置；已验证配置启用及脚本上报预览，Codex 会话内的真机投射尚待验证。 |
| **DeepSeek** | **DeepSeek Harness（DSH）** | 提供状态上报插件包；会话内调用、接收器渲染和现场看到投射均已有验证记录。 |
| **腾讯** | **WorkBuddy** | 已有设备 MCP 真机投射的用户确认；WorkBuddy / CodeBuddy 配置入口见设备 MCP 文档，不等同于 CodeBuddy 已完成真机验收。 |
| **Moonshot AI / 月之暗面** | **Kimi Work** | 已有设备 MCP 真机投射的用户确认；使用客户端 MCP 配置接入。 |

依据：[真机验收记录](docs/hardware-verification.md) · [状态上报接入与验证记录](docs/igasp.md) · [设备 MCP 客户端配置](mcp/irisgreen-mcp-server/README.md)。

以上为本项目的适配和测试记录，**不代表厂商官方合作、认证或背书**。设备 MCP 投射与 IGASP 状态上报是不同链路；目前自动注册状态服务的客户端为 Cursor、Codex、Copilot 和 DSH。

</details>

## 先体验，再接入

**模拟体验 → 连接 Agent → 实体投射**

<details>
<summary>展开快速开始：从模拟输出到真机投射</summary>

### 1. 没有设备，也能开始

用模拟输出体验图像投递链路。从仓库根目录，在已准备好的 Python 环境中运行：

```powershell
python -m pip install -r requirements.txt
python examples\image-projection\main.py --simulate
```

模拟器验证图像投递，不连接真实 Agent，也不会出光。

### 2. 连接你的 Agent

注册状态上报服务，先在本机预览消息：

```powershell
python -m agent_status.setup
python -m agent_status.http --preview irisgreen_data\status.png
```

第一条命令为 Cursor、Codex、Copilot 和 DSH 准备各自身份的接入配置，令牌只保存在本机用户目录。DSH 还需在 Plugins 页面安装生成的插件包并新开会话；其他客户端需重新加载并启用工具。

第二条命令启动共享接收器，**默认只生成预览图，不出光**。Agent 使用 `report_expression` 报告重要消息；完整步骤见 [IGASP 接入说明](docs/igasp.md)。

### 3. 让消息出现在眼前

需要具备蓝牙能力的电脑、IrisGreen 设备及合适的哑光投射表面。由操作者按 [真机输出说明](docs/igasp.md#presentation-and-physical-acceptance) 配置接收器并启用设备输出；**仅共享接收器持有蓝牙连接**，不要让多个 Agent 同时启动设备服务。保持光路安全，不朝人眼投射。

投射尺寸、明暗与可读性会随距离、环境光和表面变化。HTTP / MCP 接收成功不等于已经投到实物上，请现场确认内容、方向与可读性。具体硬件规格、价格和购买信息以产品页为准。

</details>

消息由 Agent 主动上报，不自动窥探内部推理；提醒不等于授权。IrisGreen 专注 Agent 与人的物理交互，不是通用影音投影方案。

## 专注你的事，让重要消息来找你。

**[了解并购买 IrisGreen →](https://irisarworld.com/irisgreen/?utm_source=github&utm_medium=readme&utm_campaign=irisgreen-agent-signal)** · [先体验模拟输出](#先体验再接入) · [接入你的 Agent](docs/igasp.md)

[系统架构](docs/architecture.md) · [接入协议](docs/igasp.md) · [真机验证](docs/hardware-verification.md)
