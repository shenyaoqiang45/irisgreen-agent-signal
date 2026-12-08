# IrisGreen

**English** · [简体中文](readme-cn.md)

## Your AI is working. You don't have to watch.

**Bring important agent updates beyond the chat window.**

IrisGreen projects progress, results, and requests for confirmation onto a physical surface in front of you. Less switching back to chat. More room to focus.

**[Get the IrisGreen projector →](https://irisarworld.com/irisgreen/?utm_source=github&utm_medium=readme&utm_campaign=irisgreen-agent-signal)** · [Connect your agent](#your-agent-can-connect-too) · [No device? Try the simulator](#try-it-then-connect)

## Important updates, visible at a glance.

<table>
  <tr>
    <th>Cursor</th>
    <th>OpenAI Codex</th>
    <th>DeepSeek Harness</th>
  </tr>
  <tr>
    <td><img src="docs/images/irisgreen-agent-experience.png" width="280" alt="AI-enhanced Cursor illustration: a green projection announces that a tweet draft is ready."></td>
    <td><img src="docs/images/irisgreen-openai-codex.png" width="280" alt="AI-enhanced OpenAI Codex illustration: a green projection announces that a fix is ready, tests passed, and changes await review."></td>
    <td><img src="docs/images/irisgreen-deepseek-harness.png" width="280" alt="AI-enhanced DeepSeek Harness illustration: a green projection reports an issue and a safer plan awaiting confirmation."></td>
  </tr>
</table>

- **Less checking** — See progress at a glance instead of repeatedly scanning logs.
- **Less waiting around** — Get a visible signal when results are ready.
- **You stay in control** — Receive a reminder when input is needed; take action in the original client.

Not another work screen. A signal from your agent.

## Browse X in Edge. Select text. Look up for the translation.

**English stays on screen. The English original and Chinese translation appear in front of you.**

While browsing X (Twitter) in Microsoft Edge, select an English word, phrase, or short sentence. IrisGreen can project the original alongside its Chinese translation. Keep reading your timeline without switching to a translation window.

<img src="docs/images/irisgreen-edge-x-translation.png" width="480" alt="AI-generated concept: selecting Stay curious. on X in Edge projects the English original and its Chinese translation onto a cardboard box.">

*AI-generated concept illustration, not a photograph documenting a hardware acceptance test.*

Load the [Page Glance browser extension](extensions/page-glance), configure the receiver token, and enable selection translation. Physical projection also requires device output to be enabled on the receiver. Currently, short selections are translated into Chinese; this is not whole-page translation or bidirectional English–Chinese translation. See the [IGASP guide](docs/igasp.md) for integration details.

## Your agent can connect too

**GitHub Copilot · Cursor · OpenAI Codex · DeepSeek Harness · Tencent WorkBuddy · Kimi Work**

Integration paths are available across six vendors or ecosystems. Client support and verification coverage vary.

<details>
<summary>View integration options and hardware verification status</summary>

| Vendor / ecosystem | Agent client | Integration and verification status |
|---|---|---|
| **GitHub / Microsoft** | **GitHub Copilot** | Device MCP projection has been verified on hardware from VS Code. The `irisgreen-status` reporting tool has also been called and accepted within a session; visual confirmation of the resulting card is still pending. |
| **Cursor / Anysphere** | **Cursor** | Device MCP projection has been verified on hardware, with photography featured on this page. Automatic `irisgreen-status` configuration is available; in-client acceptance of the status reporting path is tracked separately. |
| **OpenAI** | **Codex** | Shared MCP configuration is available for the CLI, IDE extension, and desktop app. Configuration enablement and script-based reporting previews have been verified; physical projection from a Codex session is still pending verification. |
| **DeepSeek** | **DeepSeek Harness (DSH)** | A status reporting plugin package is available. In-session calls, receiver rendering, and on-site observation of physical projection have all been recorded. |
| **Tencent** | **WorkBuddy** | A user has confirmed device MCP projection on hardware. WorkBuddy / CodeBuddy configuration entry points are documented in the device MCP guide; this does not mean CodeBuddy has passed hardware acceptance testing. |
| **Moonshot AI** | **Kimi Work** | A user has confirmed device MCP projection on hardware. Connect through the client's MCP configuration. |

Sources: [Hardware verification records](docs/hardware-verification.md) · [Status reporting integration and verification records](docs/igasp.md) · [Device MCP client configuration](mcp/irisgreen-mcp-server/README.md).

These are this project's integration and testing records, **not official vendor partnerships, certifications, or endorsements**. Device MCP projection and IGASP status reporting are separate paths. Automatic status service registration currently supports Cursor, Codex, Copilot, and DSH.

</details>

## Try it, then connect

**Simulate → Connect your agent → Project onto a physical surface**

<details>
<summary>Quick start: from simulated output to physical projection</summary>

### 1. Start without a device

Try the image delivery path with simulated output. From the repository root, in a prepared Python environment, run:

```powershell
python -m pip install -r requirements.txt
python examples\image-projection\main.py --simulate
```

The simulator validates image delivery. It does not connect to a real agent or emit light.

### 2. Connect your agent

Register the status reporting service and preview messages locally first:

```powershell
python -m agent_status.setup
python -m agent_status.http --preview irisgreen_data\status.png
```

The first command prepares integration configuration with separate identities for Cursor, Codex, Copilot, and DSH. Tokens are stored only in the local user directory. For DSH, install the generated plugin package from the Plugins page and start a new session. For other clients, reload and enable the tools.

The second command starts the shared receiver. **By default, it generates a preview image only and emits no light.** Agents use `report_expression` to report important updates. See the [IGASP integration guide](docs/igasp.md) for the full setup.

### 3. Bring updates into view

You need a Bluetooth-capable computer, an IrisGreen device, and a suitable matte projection surface. The operator must configure the receiver and enable device output using the [physical output instructions](docs/igasp.md#presentation-and-physical-acceptance). **Only the shared receiver may hold the Bluetooth connection**; do not let multiple agents start device services at the same time. Keep the light path safe and never project toward anyone's eyes.

Projection size, brightness, and readability vary with distance, ambient light, and surface. An HTTP / MCP receipt does not prove that content appeared on a physical surface. Confirm the content, orientation, and readability on-site. Refer to the product page for hardware specifications, pricing, and purchase information.

</details>

Agents actively report messages; IrisGreen does not automatically inspect their internal reasoning. A reminder is not authorization. IrisGreen focuses on physical interaction between agents and people, not general-purpose audiovisual projection.

## Stay focused. Let important updates come to you.

**[Explore and buy IrisGreen →](https://irisarworld.com/irisgreen/?utm_source=github&utm_medium=readme&utm_campaign=irisgreen-agent-signal)** · [Try simulated output](#try-it-then-connect) · [Connect your agent](docs/igasp.md)

[Architecture](docs/architecture.md) · [Integration protocol](docs/igasp.md) · [Hardware verification](docs/hardware-verification.md)
