<p align="center">
  <img src="assets/cover.png" alt="Liquid Glass Sidebar · 液态玻璃侧边栏 — illustrated preview / 效果示意图" width="100%">
</p>

<p align="center"><b>Liquid Glass Sidebar · 液态玻璃侧边栏</b><br>Apple silicon &nbsp; · &nbsp; macOS 26+ &nbsp; · &nbsp; DeepSeek Harness Desktop</p>

<p align="center"><a href="README.md">English</a> &nbsp; / &nbsp; <a href="README.zh-CN.md">简体中文</a> &nbsp; · &nbsp; <a href="../../releases/latest"><b>Download / 下载安装包 ↗</b></a> &nbsp; · &nbsp; <a href="LICENSE">MIT License</a></p>

> Give the session list and dock a translucent backdrop. Keep the conversation in focus.<br>
> 为会话栏和停靠面板铺一层通透的玻璃，让极光留在对话两侧。

## Light at the edges

Choose how much of your desktop shows through the sidebar. The glass uses **AppKit’s native `NSGlassEffectView`**, not a CSS blur. Turn on either side independently. Terminal, code and web content keep their own backgrounds.

<p align="center"><img src="docs/preview.svg" width="640" alt="Illustration of glass sidebars framing an opaque conversation"></p>
<p align="center"><sub>Illustrations, not screenshots · The material responds to your wallpaper and window position.</sub></p>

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

1. Under [Releases](../../releases/latest), download **`dsh-prism-glass-rail-2.3.2-macos-arm64.zip`**, not the automatic source archive. Extract it to a permanent folder.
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

Created by [@MinXanadu](https://github.com/MinXanadu) · [All contributors](../../graphs/contributors)
