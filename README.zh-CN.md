<p align="center"><a href="docs/preview.png"><img src="assets/live.gif" width="100%" alt="DeepSeek Harness 桌面实录：左下角的字符涟漪"></a></p>
<p align="center"><sub>macOS 桌面实录 · 原速播放 · <a href="docs/preview.png">查看高清截图</a></sub></p>

<h3 align="center">复制这段话，发给你的编程助手</h3>

```text
请按以下仓库检查我的 Mac 是否兼容液态玻璃侧边栏，找到 arm64 发行包。
先解释本地调试端口和原生模块的风险，等我确认后再安装。
https://github.com/MinXanadu/dsh-prism-glass-rail
```

<p align="center"><sub>Apple 芯片 · macOS 26+ · 启用时会短暂开放本机调试端口 9229</sub></p>

<p align="center">
  <a href="https://github.com/MinXanadu/dsh-prism-glass-rail/stargazers"><img src="https://img.shields.io/github/stars/MinXanadu/dsh-prism-glass-rail" alt="GitHub stars"></a>
  <a href="https://github.com/MinXanadu/dsh-prism-glass-rail/releases/latest"><img src="https://img.shields.io/github/v/release/MinXanadu/dsh-prism-glass-rail" alt="Release"></a>
  <img src="https://img.shields.io/badge/macOS-26%2B-blue" alt="macOS 26+">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT"></a>
</p>

<p align="center">简体中文 | <a href="README.md">English</a> &nbsp; · &nbsp; <strong><a href="https://github.com/MinXanadu/dsh-prism-glass-rail/releases/latest">下载插件</a></strong> &nbsp; · &nbsp; <a href="#安装">安装说明</a></p>

<p align="center">如果这个项目对你有帮助，欢迎点亮右上角的 ★ Star。</p>

## 液态玻璃侧边栏是什么？

液态玻璃侧边栏为 DeepSeek Harness 桌面端的会话列表和停靠面板加上玻璃效果。你可以只让左侧透出壁纸，右侧保持原样。

插件调用 AppKit 的 **`NSGlassEffectView`**。终端、代码和网页正文保留原有背景。

<p align="center"><img src="assets/ripple.gif" width="422" alt="侧栏底部的字符涟漪与渐变光带"></p>
<p align="center"><sub>鼠标经过侧栏时，字符涟漪随之移动。原速实录。</sub></p>

| 想要的效果 | 在设置里试试 |
| :--- | :--- |
| **通透玻璃** | 从默认的 0% 磨砂、35% 色调浓度开始。背景太抢眼时，按 1% 步长增加磨砂。 |
| **星空微光** | 在「极夜星汐 → 特效模式」选「星空微光」。移动鼠标点亮附近星点，点击侧栏让光波散开。 |
| **字符涟漪** | 把星点换成起伏的字符，或选择「混合」叠加两种效果。 |
| **静态极光** | 选择「纯极光」并打开「静态极光」。想保留流动又减少耗电，可改用 12 FPS 的低功耗模式。 |

## 安装

**适用环境：** Apple 芯片 Mac、macOS 26 及以上、DeepSeek Harness 桌面版（`^0.4.1-alpha.1`）。这是非官方插件，独立浏览器不支持原生玻璃。

> [!WARNING]
> 插件会短暂开启本机 Electron 主进程调试接口（端口 9229）并加载原生模块。其他本机进程可能访问调试接口；版本不兼容可能导致应用崩溃。请只安装你信任的版本。

1. 在 [Releases](https://github.com/MinXanadu/dsh-prism-glass-rail/releases/latest) 下载 **`dsh-prism-glass-rail-2.3.2-macos-arm64.zip`**，不要选择自动生成的源码压缩包。解压到准备长期保留的位置。
2. 打开 DSH **插件 → 添加插件**，选择解压后含 `package.json` 的文件夹，启用插件。请勿与旧的本地版同时加载。
3. 打开 **插件 → 已安装 → 液态玻璃侧边栏 → 设置**，调整磨砂程度，点击 **保存设置**，在主窗口查看效果。保存成功只表示配置已写入。

## 使用提示

- **显示范围：** 右侧需要打开停靠面板。全屏、抽屉布局、窄窗口或强制颜色模式下暂停玻璃。
- **动态效果：** 同一侧需同时开启玻璃和极光，且极光强度大于零，才会显示星点或字符。系统「减少动态效果」会暂停动画和交互。只有可选的 AI 状态联动需要光汐主题。
- **隐私：** 特效使用本机布局、指针位置、会话标识和活动标记，不读取对话正文，不接入分析服务。诊断日志 `inject.log` 可能含本地路径，请勿直接公开。
- **恢复：** 停用插件，完全退出后重启 DSH。也可在应用启动环境设置 `PRISM_GLASS_OFF=1` 跳过原生操作。若已开启其他调试器，请关闭后重试。

## 从源码构建

在配有 macOS 26 SDK、Xcode 命令行工具和 Node.js 24（含头文件）的 Mac 上，进入仓库根目录运行：

```sh
npm run build:native
npm test
```

如果未找到头文件，将 `GLASS_NODE_HEADERS` 指向包含 `node_api.h` 的目录。构建后在「添加插件」中选择仓库目录。预编译 ZIP 包含 arm64 原生模块，源码仓库不含二进制。由 DSH 提供宿主环境并解析 `@deepseek-ai/schemastery` 同级依赖。

## 贡献者

<a href="https://github.com/MinXanadu"><img src="https://avatars.githubusercontent.com/u/93151559?s=128" width="64" height="64" alt="MinXanadu"></a>

插件作者：[@MinXanadu](https://github.com/MinXanadu) · [全部贡献者](https://github.com/MinXanadu/dsh-prism-glass-rail/graphs/contributors)
