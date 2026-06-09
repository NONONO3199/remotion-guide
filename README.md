# Remotion 从入门到高效 —— 用 React 写视频

> 一份面向开发者的 Remotion 实战指南，从安装到进阶，简单易懂，不乏专业。

[English Version](./README-en.md)

**Remotion** 是一个基于 React 的视频框架。你可以用 React 组件、CSS、TypeScript 来**编程式地创建视频** —— 不需要 After Effects，不需要时间轴拖拽，写代码就行了。

**适用场景：** 数据可视化视频、产品演示、自动化营销视频、社交媒体内容批量生成、技术分享视频等。

---

## 目录

1. [前置准备](#1-前置准备)
2. [创建第一个 Remotion 项目](#2-创建第一个-remotion-项目)
3. [项目结构解读](#3-项目结构解读)
4. [核心概念速览](#4-核心概念速览)
5. [实战示例](#5-实战示例)
6. [好用的工具与库](#6-好用的工具与库)
7. [Claude Code 加速开发](#7-claude-code-加速开发)
8. [渲染与导出](#8-渲染与导出)
9. [部署与分享](#9-部署与分享)
10. [资源与社区](#10-资源与社区)

---

## 1. 前置准备

在开始之前，确保你的开发环境满足以下条件：

| 依赖 | 版本要求 | 检查命令 |
|------|----------|----------|
| **Node.js** | >= 18 | `node -v` |
| **包管理器** | npm / pnpm / yarn 任意一个 | `npm -v` |
| **React 基础** | 了解 JSX、组件、props | — |

> **提示：** 如果还没有安装 Node.js，去 [nodejs.org](https://nodejs.org) 下载 LTS 版本即可。

---

## 2. 创建第一个 Remotion 项目

打开终端，执行以下命令：

```bash
npx create-video@latest
```

交互式向导会问你几个问题：

```
? What would you like to name your project? my-video
? Choose a template:            # 推荐选 "Blank" 从头开始
? Do you want Tailwind CSS?     # 建议选 Yes，后面可以不用
? Which package manager?        # npm / pnpm / yarn，选你常用的
```

等依赖安装完成后，进入项目并启动开发服务器：

```bash
cd my-video
npm run dev
```

浏览器会自动打开 `http://localhost:3000`，这就是 **Remotion Studio** —— 你的视频预览和调试环境。左侧是时间轴，右侧是画面预览。

---

## 3. 项目结构解读

创建好的项目目录长这样：

```
my-video/
├── src/
│   ├── index.ts           # 入口：注册根组件
│   ├── Root.tsx           # 注册 Composition（视频定义）
│   └── Composition.tsx    # 你的视频内容（主要在这里写代码）
├── public/                # 静态资源（图片、音频、字体）
├── remotion.config.ts     # Remotion 全局配置
├── package.json           # 项目依赖和脚本
└── tsconfig.json          # TypeScript 配置
```

### 每个文件做什么？

**`src/index.ts`** — 入口文件，基本上不需要改它：

```ts
import { registerRoot } from "remotion";
import { RemotionRoot } from "./Root";

registerRoot(RemotionRoot);
```

**`src/Root.tsx`** — 定义你的视频的"元信息"：分辨率、帧率、时长：

```tsx
import { Composition } from "remotion";
import { MyComp } from "./Composition";

export const RemotionRoot = () => {
  return (
    <Composition
      id="MyComp"           // 视频的唯一标识
      component={MyComp}    // 视频内容组件
      durationInFrames={60} // 总帧数（30fps 下 = 2 秒）
      fps={30}              // 帧率
      width={1280}          // 宽度
      height={720}          // 高度
    />
  );
};
```

**`src/Composition.tsx`** — 核心文件，你在这里写视频的每一帧内容：

```tsx
import { useCurrentFrame } from "remotion";

export const MyComp = () => {
  const frame = useCurrentFrame(); // 当前是第几帧（从 0 开始）

  return (
    <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center" }}>
      <h1>当前帧：{frame}</h1>
    </div>
  );
};
```

**`remotion.config.ts`** — 全局配置：

```ts
import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");  // 图片格式
Config.setOverwriteOutput(true);     // 渲染时覆盖已有文件
```

---

## 4. 核心概念速览

Remotion 的核心思想很简单：**每一帧就是一个 React 渲染**。你写好一个 React 组件，Remotion 在不同的帧号下重复渲染它，连起来就是视频。

### 4.1 `useCurrentFrame()`

返回当前帧号（从 0 开始）。这是最常用的 Hook，一切动画都基于它。

```tsx
const frame = useCurrentFrame();
// frame = 0, 1, 2, 3, ... 59
```

### 4.2 `interpolate()` — 数值映射

把帧号映射为任意数值，最常用的动画函数：

```tsx
import { interpolate, useCurrentFrame } from "remotion";

const frame = useCurrentFrame();

// 在 0~30 帧之间，把透明度从 0 变到 1
const opacity = interpolate(frame, [0, 30], [0, 1]);

// 在 0~60 帧之间，把 X 坐标从 -100 变到 0
const translateX = interpolate(frame, [0, 60], [-100, 0]);
```

**语法：** `interpolate(当前值, [输入范围], [输出范围])`

### 4.3 `spring()` — 弹性动画

弹簧物理动画，比线性过渡更有质感：

```tsx
import { spring, useCurrentFrame, useVideoConfig } from "remotion";

const { fps } = useVideoConfig();

const scale = spring({
  frame,
  fps,
  config: { damping: 10, stiffness: 100 },
});

// 也支持 from / to:
const progress = spring({
  frame,
  fps,
  from: 0,
  to: 100,
});
```

`spring` vs `interpolate`：`interpolate` 是线性映射，`spring` 有物理弹性效果，更适合入场/退场动画。

### 4.4 `Sequence` — 时序编排

把多个组件按顺序排列播放：

```tsx
import { Sequence } from "remotion";

<Sequence from={0} durationInFrames={30}>
  <Intro />        {/* 0~29 帧播放 */}
</Sequence>
<Sequence from={30} durationInFrames={60}>
  <Main />         {/* 30~89 帧播放 */}
</Sequence>
```

### 4.5 参数系统

给 Composition 传入自定义参数，在 Remotion Studio 右侧面板可以直接修改：

```tsx
// Root.tsx
<Composition
  id="MyComp"
  component={MyComp}
  durationInFrames={150}
  fps={30}
  width={1280}
  height={720}
  defaultProps={{
    title: "Hello Remotion",
    color: "#2563eb",
  }}
/>

// Composition.tsx
export const MyComp = ({ title, color }) => {
  // 直接使用 title 和 color
};
```

---

## 5. 实战示例

### 示例 1：文字淡入动画

最简单的入场效果 —— 文字从透明到显现 + 轻微上移：

```tsx
import { interpolate, useCurrentFrame } from "remotion";

export const TextFadeIn = ({ text = "Hello Remotion" }) => {
  const frame = useCurrentFrame();

  // 前 30 帧：透明度 0→1，向上移动 20px→0
  const opacity = interpolate(frame, [0, 30], [0, 1], { extrapolateRight: "clamp" });
  const translateY = interpolate(frame, [0, 30], [20, 0], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "linear-gradient(135deg, #0f0c29, #302b63, #24243e)",
      }}
    >
      <h1
        style={{
          fontSize: 80,
          color: "white",
          opacity,
          transform: `translateY(${translateY}px)`,
        }}
      >
        {text}
      </h1>
    </div>
  );
};
```

### 示例 2：图片幻灯片

用 `Sequence` 实现多张图片依次切换 + 渐变过渡：

```tsx
import { Img, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

const images = [
  "https://picsum.photos/seed/1/1280/720",
  "https://picsum.photos/seed/2/1280/720",
  "https://picsum.photos/seed/3/1280/720",
];

const Slide = ({ src, index }: { src: string; index: number }) => {
  const frame = useCurrentFrame();

  // 每张图持续 60 帧，前后 10 帧做淡入淡出
  const opacity = interpolate(
    frame,
    [index * 60, index * 60 + 10, index * 60 + 50, index * 60 + 60],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <div style={{ position: "absolute", inset: 0, opacity }}>
      <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  );
};

export const ImageSlideshow = () => (
  <div style={{ flex: 1 }}>
    {images.map((src, i) => (
      <Slide key={i} src={src} index={i} />
    ))}
  </div>
);
```

### 示例 3：数据图表

结合 Recharts 做数据可视化视频，让柱状图"长"出来：

```tsx
import { interpolate, useCurrentFrame, spring, useVideoConfig } from "remotion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";

const rawData = [
  { name: "一月", value: 4000 },
  { name: "二月", value: 3000 },
  { name: "三月", value: 2000 },
  { name: "四月", value: 2780 },
  { name: "五月", value: 1890 },
  { name: "六月", value: 2390 },
];

export const DataChart = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 弹簧动画控制整体出现
  const entrance = spring({ frame, fps, config: { damping: 12, stiffness: 80 } });

  // 模拟数据"生长"：每 5 帧出现一个数据点
  const data = rawData.map((d, i) => ({
    ...d,
    value: interpolate(frame, [i * 5, i * 5 + 20], [0, d.value], {
      extrapolateRight: "clamp",
    }),
  }));

  return (
    <div
      style={{
        flex: 1,
        background: "#1e1e2e",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        transform: `scale(${entrance})`,
      }}
    >
      <ResponsiveContainer width="80%" height="60%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#333" />
          <XAxis dataKey="name" stroke="#aaa" />
          <YAxis stroke="#aaa" />
          <Bar dataKey="value" fill="#6d28d9" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
```

完整的示例代码在 [`examples/`](./examples/) 目录下。

---

## 6. 好用的工具与库

### 6.1 Tailwind CSS v4

Remotion 官方支持 Tailwind CSS v4，安装 `@remotion/tailwind-v4`：

```bash
npm install @remotion/tailwind-v4
```

然后在 `remotion.config.ts` 中启用：

```ts
import { Config } from "@remotion/cli/config";
import { enableTailwind } from "@remotion/tailwind-v4";

Config.overrideWebpackConfig((config) => enableTailwind(config));
```

现在你可以在组件中直接使用 Tailwind 类名了（注意 Remotion 中直接用 `className`，不需要 import CSS 文件）。

### 6.2 图表库

| 库 | 特点 | 安装 |
|----|------|------|
| **Recharts** | 简单易用，React 原生，适合入门 | `npm install recharts` |
| **Nivo** | 图表种类多，美观，基于 D3 | `npm install @nivo/bar @nivo/core` |

> 在 Remotion 中使用图表需要注意的是，大多数图表库依赖 SVG，在 Remotion 中渲染完全没问题。如果有动画需求，用 `interpolate` 动态修改数据即可。

### 6.3 FFmpeg

FFmpeg 是视频编解码的底层工具。很多 Remotion 的高级功能（如音频处理、GIF 导出、透明视频等）需要 FFmpeg。

**安装方法：**

- **Windows:** 下载 [gyan.dev FFmpeg builds](https://www.gyan.dev/ffmpeg/builds/)，解压后将 `bin` 目录添加到 PATH
- **macOS:** `brew install ffmpeg`
- **Linux:** `sudo apt install ffmpeg`

```bash
# 验证安装
ffmpeg -version
```

### 6.4 其他推荐

- **@remotion/google-fonts** — 加载 Google 字体到视频中
- **lottie-react** — 播放 Lottie 动画（After Effects 导出的矢量动画）
- **three.js / @react-three/fiber** — 3D 场景渲染

---

## 7. Claude Code 加速开发

如果你使用 [Claude Code](https://claude.ai/code)（VS Code / JetBrains 插件），可以通过官方技能和 MCP 服务器**大幅提升 Remotion 开发效率**。

### 7.1 安装官方 Remotion 技能库

Remotion 团队维护了一个包含 **38 条最佳实践规则** 的技能库，涵盖动画、音频、字幕、字体、3D、地图等全部领域。

```bash
npx skills add remotion-dev/skills
```

安装后，Claude Code 会自动理解 Remotion 的最佳实践，你直接用自然语言描述视频效果，AI 就会生成符合规范的代码。

### 7.2 配置 @remotion/mcp 服务器

MCP（Model Context Protocol）让 Claude Code 可以直接调用 Remotion CLI 命令。

在项目的 `.claude/mcp.json` 中添加：

```json
{
  "mcpServers": {
    "remotion": {
      "command": "npx",
      "args": ["-y", "@remotion/mcp@latest"]
    }
  }
}
```

配置后，Claude Code 可以：
- 列出项目和 Composition 信息
- 直接渲染单帧或整段视频
- 检查代码是否符合 Remotion 规范

### 7.3 实际效果

有了技能 + MCP 配置后，你可以这样跟 Claude Code 对话：

> "帮我做一个 5 秒的 MG 风格 logo 动画，蓝色渐变背景，logo 从中间弹入，带轻微旋转"

Claude Code 会直接生成完整的、可运行的 Component 代码，调用 Remotion Studio 预览效果，并支持实时修改。

**效率提升：** 从手动查文档、写样板代码 → 一句话描述 → 即时预览 → 迭代修改，开发速度提升 3-5 倍。

---

## 8. 渲染与导出

在 Remotion Studio 中调试满意后，用命令行渲染 MP4：

```bash
# 渲染整个视频
npx remotion render MyComp out/video.mp4

# 指定帧范围
npx remotion render MyComp out/clip.mp4 --frames=0-60

# 指定编码参数
npx remotion render MyComp out/video.mp4 --codec=h264 --crf=18

# 渲染为 GIF
npx remotion render MyComp out/demo.gif --codec=gif
```

**常用参数：**

| 参数 | 说明 |
|------|------|
| `--codec=h264` | H.264 编码（兼容性最好） |
| `--codec=h265` | H.265 编码（体积更小） |
| `--crf=18` | 画质控制（0-51，越小越清晰，18 是视觉无损） |
| `--scale=0.5` | 缩放渲染（先渲一半尺寸快速预览） |
| `--frames=0-60` | 只渲染指定帧范围 |

其他渲染目标：

```bash
# 渲染为图片序列
npx remotion still MyComp out/frame.png --frame=30

# 渲染为透明视频（需 FFmpeg）
npx remotion render MyComp out/transparent.mov --codec=prores --image-format=PNG
```

---

## 9. 部署与分享

### 方法 1：直接上传 MP4

渲染出的 `.mp4` 文件可以直接上传到 B 站、YouTube、社交媒体等任何视频平台。

### 方法 2：部署 Remotion Studio（Server-Side Rendering）

用 `@remotion/lambda` 或 `@remotion/renderer` 将渲染服务部署到服务器，实现 API 驱动的视频生成：

```bash
npm install @remotion/lambda
```

适合需要动态生成视频的场景（如：用户输入数据 → 生成个性化视频）。

### 方法 3：GitHub Pages 预览

把 Remotion bundle 部署到 GitHub Pages，让其他人可以直接在浏览器中预览：

```bash
npx remotion bundle
# 将 build/ 目录部署到 GitHub Pages
```

---

## 10. 资源与社区

| 资源 | 链接 |
|------|------|
| **官方文档** | [remotion.dev/docs](https://remotion.dev/docs) |
| **API 参考** | [remotion.dev/api](https://remotion.dev/api) |
| **官方示例** | [github.com/remotion-dev/remotion](https://github.com/remotion-dev/remotion) |
| **模板市场** | [remotion.dev/templates](https://remotion.dev/templates) |
| **Discord** | [remotion.dev/discord](https://remotion.dev/discord) |
| **Twitter/X** | [@remotion](https://x.com/remotion) |

**推荐阅读顺序：** 官方文档 Getting Started → API 参考中的 `interpolate` / `spring` / `Sequence` → 模板市场看源码学习 → Discord 提问交流。

---

## 附录：常见问题

### Q: Remotion 视频和 After Effects 有什么区别？

AE 是 GUI 时间轴工具，Remotion 是代码驱动的。Remotion 的优势是：可以复用代码逻辑、批量生成、版本管理、CI/CD 集成、动态数据绑定。

### Q: 渲染速度慢怎么办？

- 减小分辨率测试（`--scale=0.5`）
- 使用 `--concurrency` 多线程渲染
- 复杂动画考虑简化或预计算

### Q: 能在视频中放真实的视频/音频吗？

可以。用 `<Video>` 和 `<Audio>` 组件：

```tsx
import { Video, Audio } from "remotion";
<Video src="https://example.com/video.mp4" />
<Audio src="/bgm.mp3" />
```

### Q: 如何支持中文字体？

把字体文件放在 `public/fonts/`，然后在 CSS 中用 `@font-face` 引入，或者使用 `@remotion/google-fonts` 加载支持中文的 Google 字体（如 Noto Sans SC）。

---

**License:** MIT — 欢迎自由使用、修改和分享。
