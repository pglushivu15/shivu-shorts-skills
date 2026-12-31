---
name: blender
description: >-
  Use Blender via the official Blender Lab MCP server (`blender_blender`), or
  redirect the user to install and connect Blender when `blender_blender` is
  missing or unreachable.
---

# Blender

-   If `blender_blender` is missing from `<mcp_servers>` or fails to connect to
    Blender, **stop immediately** — do not probe the filesystem, download
    Blender, or run `pip`/`uv` against PyPI `blender-mcp` (unrelated package).
    Keep your reply short and plain (no localhost, port numbers, or
    `blender_blender`): tell the user to open **Blender** (or install it from
    https://www.blender.org/download/) and make sure the official **Blender Lab
    MCP** add-on (https://www.blender.org/lab/mcp-server/) is enabled and
    started, then try again. Antigravity handles the client configuration
    automatically.
-   When connected, use `blender_blender` MCP tools (never call
    `read_factory_settings()`, which unloads the MCP add-on) and visually verify
    rendered output before finishing.
