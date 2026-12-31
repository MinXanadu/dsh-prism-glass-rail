<p align="center">
  <img src="assets/cover.png" alt="Liquid Glass Sidebar · 液态玻璃侧边栏 — illustrated preview / 效果示意图" width="100%">
</p>

<p align="center"><b>Liquid Glass Sidebar · 液态玻璃侧边栏</b><br>Apple silicon &nbsp; · &nbsp; macOS 26+ &nbsp; · &nbsp; DeepSeek Harness Desktop</p>

<p align="center"><a href="README.md">English</a> &nbsp; / &nbsp; <a href="README.zh-CN.md">简体中文</a> &nbsp; · &nbsp; <a href="../../releases/latest"><b>Download / 下载安装包 ↗</b></a> &nbsp; · &nbsp; <a href="LICENSE">MIT License</a></p>

> 为会话栏和停靠面板铺一层通透的玻璃，让极光留在对话两侧。

## 光停在两侧，对话留在中央

侧栏使用 macOS 原生 **`NSGlassEffectView`**，不是用 CSS 模糊模拟玻璃。左侧会话栏、右侧停靠面板可单独开启。终端、代码和网页正文保留自己的背景。

<p align="center"><img src="docs/preview.svg" width="640" alt="双侧玻璃与极光围绕中央对话区域的效果示意图"></p>
<p align="center"><sub>配图为原创示意图，并非实机截图。实际折射会随桌面壁纸和窗口位置变化。</sub></p>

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

1. 在 [Releases](../../releases/latest) 下载 **`dsh-prism-glass-rail-2.3.2-macos-arm64.zip`**，不要选择自动生成的源码压缩包。解压到准备长期保留的位置。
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

插件作者：[@MinXanadu](https://github.com/MinXanadu) · [全部贡献者](../../graphs/contributors)
