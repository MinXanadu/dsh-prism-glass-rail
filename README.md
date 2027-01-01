<p align="center"><a href="docs/preview.png"><img src="assets/live.gif" width="100%" alt="DeepSeek Harness desktop recording with glyph ripples at bottom left"></a></p>
<p align="center"><sub>Recorded on macOS · real time · <a href="docs/preview.png">Full-resolution screenshot</a></sub></p>

<h3 align="center">Copy this prompt and send it to your coding agent</h3>

```text
Check my Mac against the requirements below and find the arm64 release of Liquid Glass Sidebar.
Explain the local debugger and native module risks. Wait for my confirmation before installing.
https://github.com/MinXanadu/dsh-prism-glass-rail
```

<p align="center"><sub>Apple silicon · macOS 26+ · Activation briefly opens local debugger port 9229</sub></p>

<p align="center">
  <a href="https://github.com/MinXanadu/dsh-prism-glass-rail/stargazers"><img src="https://img.shields.io/github/stars/MinXanadu/dsh-prism-glass-rail" alt="GitHub stars"></a>
  <a href="https://github.com/MinXanadu/dsh-prism-glass-rail/releases/latest"><img src="https://img.shields.io/github/v/release/MinXanadu/dsh-prism-glass-rail" alt="Release"></a>
  <img src="https://img.shields.io/badge/macOS-26%2B-blue" alt="macOS 26+">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT"></a>
</p>

<p align="center"><a href="README.zh-CN.md">简体中文</a> | English &nbsp; · &nbsp; <strong><a href="https://github.com/MinXanadu/dsh-prism-glass-rail/releases/latest">Download</a></strong> &nbsp; · &nbsp; <a href="#install">Install</a></p>

<p align="center">If you find Liquid Glass Sidebar useful, give it a ★ on GitHub.</p>

## What Liquid Glass Sidebar is

Liquid Glass Sidebar brings macOS glass to the session list and dock in DeepSeek Harness Desktop. Let your wallpaper show through the left side while keeping the right panel solid.

The plugin uses AppKit’s **`NSGlassEffectView`**. Terminal, code and web content keep their own backgrounds.

<p align="center"><img src="assets/ripple.gif" width="422" alt="Glyph ripples and aurora at the bottom of the sidebar"></p>
<p align="center"><sub>Glyph ripples follow the pointer across the sidebar. Recorded at normal speed.</sub></p>

| Look | Try this in Settings |
| :--- | :--- |
| **Clear** | Start at 0% frost and 35% tint. Raise frost in 1% steps for a softer backdrop. |
| **Stardust** | Pick *Aurora Stardust → Effect mode → Stardust*. Move the pointer over a star or click to send out a ripple. |
| **Glyph ripple** | Trade stars for moving symbols, or choose *Mixed* to layer both. |
| **Still light** | Choose *Aurora only* and *Static aurora*. For motion with less power, use *Low power mode* (12 FPS). |

## Install

**Requirements:** Apple silicon, macOS 26 or later, and DeepSeek Harness Desktop (`^0.4.1-alpha.1`). This is an independent plugin, not an official DSH extension. It does not work in a standalone browser.

> [!WARNING]
> The plugin briefly opens the Electron main-process debugger on localhost (port 9229) and loads a native module. Other local processes could access the debugger. An incompatible update can crash the app. Only install a build you trust.

1. Under [Releases](https://github.com/MinXanadu/dsh-prism-glass-rail/releases/latest), download **`dsh-prism-glass-rail-2.3.2-macos-arm64.zip`**, not the automatic source archive. Extract it to a permanent folder.
2. In DSH, open **Plugins → Add plugin** and choose the extracted directory containing `package.json`. Enable the plugin. Do not load the older local edition at the same time.
3. Open **Plugins → Installed → Liquid Glass sidebar → Settings**. Change the frost level, select **Save settings**, then check the main window. A successful save confirms the settings, not native rendering.

## What to expect

- **Layout:** The right pane needs a docked panel. Glass pauses in fullscreen, drawer layouts, narrow windows and forced-colors mode.
- **Motion:** Turn on both glass and aurora on the same side and keep intensity above zero for particles. Reduce Motion stops animations and pointer effects. Only the optional AI activity effect requires LumaTide.
- **Privacy:** Effects use local layout, pointer positions, session identifiers and activity markers, not conversation text. There is no analytics service. Diagnostics in `inject.log` may include local paths; redact them before sharing.
- **Recovery:** Disable the plugin, fully quit DSH and reopen it. To skip the native helper, set `PRISM_GLASS_OFF=1` in the app’s launch environment. If another debugger is active, close it before retrying.

## Build from source

Use a Mac with the macOS 26 SDK, Xcode command line tools and Node.js 24 with headers. From the repository root:

```sh
npm run build:native
npm test
```

If necessary, set `GLASS_NODE_HEADERS` to the directory containing `node_api.h`. Select this folder in **Add plugin** after building. The prebuilt ZIP includes the arm64 module; the source tree does not. DSH supplies the host environment and resolves the `@deepseek-ai/schemastery` peer.

## Contributors

<a href="https://github.com/MinXanadu"><img src="https://avatars.githubusercontent.com/u/93151559?s=128" width="64" height="64" alt="MinXanadu"></a>

Created by [@MinXanadu](https://github.com/MinXanadu) · [All contributors](https://github.com/MinXanadu/dsh-prism-glass-rail/graphs/contributors)
