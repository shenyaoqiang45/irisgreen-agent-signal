"""Materialise the DeepSeek Harness bundle that connects the IGASP reporter.

DeepSeek Harness (DSH) reaches external tools through a bundle: a package whose
`cordis.patch.yml` inserts `@deepseek-ai/dsh-mcp-client`.  The row has to name
this machine's interpreter and this checkout, so `python -m agent_status.setup`
writes the bundle instead of keeping it in version control.
"""

import json
import os
from pathlib import Path

AGENT = "dsh"
SERVER_NAME = "irisgreen-status"
PACKAGE = "@irisgreen/dsh-irisgreen-status"
VERSION = "1.0.0"

ICON = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img"
     aria-label="An agent update lit on the IrisGreen wall">
  <rect x="6" y="12" width="52" height="33" rx="5" fill="none" stroke="#37b24d" stroke-width="4"/>
  <path d="M32 45v9" fill="none" stroke="#37b24d" stroke-width="4"/>
  <path d="M22 54h20" fill="none" stroke="#37b24d" stroke-width="4" stroke-linecap="round"/>
  <path d="M17 22h18M17 31h28" fill="none" stroke="#37b24d" stroke-width="4" stroke-linecap="round"/>
  <circle cx="49" cy="22" r="4" fill="#37b24d"/>
</svg>
"""

DETAIL = """# IrisGreen status wall

Connects DeepSeek Harness to the IrisGreen Agent Status Protocol (IGASP). The
bundle inserts the `@deepseek-ai/dsh-mcp-client` bridge, which starts the
repository's stdio reporter as identity `dsh` and publishes its tools under the
`mcp__irisgreen-status__` namespace.

## What the agent gets

`report_expression` sends one short message to the local receiver. The receiver
renders it as a 640x480 binary card and the wall projector lights it; preview
mode only writes a PNG. Status, task, profile and session tools carry the rest
of the protocol.

Use one stable session ID per conversation and omit `duration_ms` and `ttl_ms`
for messages that should stay until the next one replaces them.

## Limits

The reporter speaks HTTP to `127.0.0.1:8171` only and never opens Bluetooth:
the receiver owns the projector connection. An accepted report proves the
receiver stored it, not that the wall displayed it. The tools exist only while
the receiver accepts the `dsh` identity in the credential store
(`python -m agent_status.setup dsh`); a restart of the receiver is needed the
first time a new identity appears. Reporting fails visibly instead of
pretending, and it is not a way to ask for approval.
"""


def path():
    """Where the generated bundle lives: beside the credential store."""
    override = os.environ.get("IGASP_DSH_BUNDLE")
    if override:
        return Path(override)
    base = Path(os.environ.get("IGASP_HOME") or Path.home() / ".irisgreen")
    return base / "dsh" / PACKAGE.split("/", 1)[1]


def manifest():
    return {
        "name": PACKAGE,
        "version": VERSION,
        "private": True,
        "type": "module",
        "description": "Connects DeepSeek Harness to the IrisGreen Agent Status Protocol receiver.",
        "exports": {"./locale/*.json": "./locale/*.json", "./icon": "./icon.svg"},
        "files": ["cordis.patch.yml", "locale/*.json", "docs", "icon.svg"],
        "dsh": {"bundle": {"patch": "./cordis.patch.yml"}},
    }


def patch(python, launch):
    """The loader patch row, with this machine's interpreter and reporter path."""
    return (
        "- insert:\n"
        "    - id: irisgreen-status-mcp\n"
        "      name: '@deepseek-ai/dsh-mcp-client'\n"
        "      config:\n"
        f"        serverName: {SERVER_NAME}\n"
        "        transport: stdio\n"
        f"        command: {json.dumps(str(python))}\n"
        "        args:\n"
        + "".join(f"          - {json.dumps(str(argument))}\n" for argument in (launch, "--agent", AGENT))
        + "        failOnStartupError: false\n"
    )


def render(python, launch):
    """Every file of the bundle, keyed by its path inside the package."""
    return {
        "package.json": json.dumps(manifest(), indent=2, ensure_ascii=False) + "\n",
        "cordis.patch.yml": patch(python, launch),
        "locale/en.json": json.dumps({"meta": {
            "title": "IrisGreen status wall",
            "description": "Reports important agent updates to the local IrisGreen receiver, "
                           "which renders them for the wall projector.",
            "detail": "docs/DETAIL.md"}}, indent=2, ensure_ascii=False) + "\n",
        "locale/zh.json": json.dumps({"meta": {
            "title": "IrisGreen 状态墙",
            "description": "把 Agent 的重要进展上报给本机 IrisGreen 接收器，由它渲染到投影墙上。",
            "detail": "docs/DETAIL.md"}}, indent=2, ensure_ascii=False) + "\n",
        "docs/DETAIL.md": DETAIL,
        "icon.svg": ICON,
    }


def write(directory, python, launch):
    """Write the bundle below `directory`; return (path, files that changed)."""
    directory = Path(directory)
    changed = []
    for name, text in render(python, launch).items():
        target = directory / name
        if target.exists() and target.read_text(encoding="utf-8") == text:
            continue
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(text, encoding="utf-8", newline="\n")
        changed.append(name)
    return directory, sorted(changed)
