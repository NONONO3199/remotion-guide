# Remotion: From Zero to Pro — Video Creation with React

> A developer-oriented Remotion practical guide — from installation to advanced, easy to follow, yet professional.

[中文版 (Chinese Version)](./README-zh.md)

**Remotion** is a React-based video framework. You can **programmatically create videos** using React components, CSS, and TypeScript — no After Effects, no timeline dragging, just code.

**Use cases:** Data visualization videos, product demos, automated marketing content, batch social media generation, tech explainer videos, and more.

---

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Creating Your First Remotion Project](#2-creating-your-first-remotion-project)
3. [Project Structure Walkthrough](#3-project-structure-walkthrough)
4. [Core Concepts at a Glance](#4-core-concepts-at-a-glance)
5. [Practical Examples](#5-practical-examples)
6. [Useful Tools & Libraries](#6-useful-tools--libraries)
7. [Claude Code Acceleration](#7-claude-code-acceleration)
8. [Rendering & Exporting](#8-rendering--exporting)
9. [Deployment & Sharing](#9-deployment--sharing)
10. [Resources & Community](#10-resources--community)

---

## 1. Prerequisites

Make sure your development environment meets the following requirements:

| Dependency | Version | Check Command |
|------------|---------|---------------|
| **Node.js** | >= 18 | `node -v` |
| **Package Manager** | npm / pnpm / yarn (any) | `npm -v` |
| **React Basics** | Understand JSX, components, props | — |

> **Tip:** If you don't have Node.js installed, download the LTS version from [nodejs.org](https://nodejs.org).

---

## 2. Creating Your First Remotion Project

Open your terminal and run:

```bash
npx create-video@latest
```

The interactive wizard will ask a few questions:

```
? What would you like to name your project? my-video
? Choose a template:            # "Blank" is recommended to start fresh
? Do you want Tailwind CSS?     # Suggest "Yes", you can skip later
? Which package manager?        # npm / pnpm / yarn — your preference
```

Once dependencies are installed, enter the project and start the dev server:

```bash
cd my-video
npm run dev
```

Your browser will open at `http://localhost:3000` — this is **Remotion Studio**, your video preview and debugging environment. Timeline on the left, visual preview on the right.

---

## 3. Project Structure Walkthrough

A freshly created project looks like this:

```
my-video/
├── src/
│   ├── index.ts           # Entry point: registers the root component
│   ├── Root.tsx           # Registers Composition (video definition)
│   └── Composition.tsx    # Your video content (where you'll write most code)
├── public/                # Static assets (images, audio, fonts)
├── remotion.config.ts     # Remotion global configuration
├── package.json           # Project dependencies and scripts
└── tsconfig.json          # TypeScript configuration
```

### What each file does

**`src/index.ts`** — The entry file. You'll rarely need to change it:

```ts
import { registerRoot } from "remotion";
import { RemotionRoot } from "./Root";

registerRoot(RemotionRoot);
```

**`src/Root.tsx`** — Defines your video's metadata: resolution, frame rate, duration:

```tsx
import { Composition } from "remotion";
import { MyComp } from "./Composition";

export const RemotionRoot = () => {
  return (
    <Composition
      id="MyComp"           // Unique identifier for this video
      component={MyComp}    // The video content component
      durationInFrames={60} // Total frames (at 30fps = 2 seconds)
      fps={30}              // Frame rate
      width={1280}          // Width in pixels
      height={720}          // Height in pixels
    />
  );
};
```

**`src/Composition.tsx`** — The core file where you code every frame of your video:

```tsx
import { useCurrentFrame } from "remotion";

export const MyComp = () => {
  const frame = useCurrentFrame(); // Current frame number (starting at 0)

  return (
    <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center" }}>
      <h1>Current Frame: {frame}</h1>
    </div>
  );
};
```

**`remotion.config.ts`** — Global configuration:

```ts
import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");  // Image format
Config.setOverwriteOutput(true);     // Overwrite existing files on render
```

---

## 4. Core Concepts at a Glance

Remotion's core idea is simple: **each frame is one React render**. You write a React component, and Remotion re-renders it at different frame numbers. String them together, and you have a video.

### 4.1 `useCurrentFrame()`

Returns the current frame number (starting at 0). This is the most commonly used Hook — all animations are based on it.

```tsx
const frame = useCurrentFrame();
// frame = 0, 1, 2, 3, ... 59
```

### 4.2 `interpolate()` — Value Mapping

Maps the frame number to any numeric value. The most important animation function:

```tsx
import { interpolate, useCurrentFrame } from "remotion";

const frame = useCurrentFrame();

// Over frames 0→30, change opacity from 0 to 1
const opacity = interpolate(frame, [0, 30], [0, 1]);

// Over frames 0→60, move X from -100 to 0
const translateX = interpolate(frame, [0, 60], [-100, 0]);
```

**Syntax:** `interpolate(currentValue, [inputRange], [outputRange])`

### 4.3 `spring()` — Physics-Based Animation

Spring physics animation for more natural movement:

```tsx
import { spring, useCurrentFrame, useVideoConfig } from "remotion";

const { fps } = useVideoConfig();

const scale = spring({
  frame,
  fps,
  config: { damping: 10, stiffness: 100 },
});

// Also supports from / to:
const progress = spring({
  frame,
  fps,
  from: 0,
  to: 100,
});
```

`spring` vs `interpolate`: `interpolate` is linear mapping; `spring` has physical elasticity — better for entrance/exit animations.

### 4.4 `Sequence` — Timeline Orchestration

Play multiple components in sequence:

```tsx
import { Sequence } from "remotion";

<Sequence from={0} durationInFrames={30}>
  <Intro />        {/* Plays during frames 0~29 */}
</Sequence>
<Sequence from={30} durationInFrames={60}>
  <Main />         {/* Plays during frames 30~89 */}
</Sequence>
```

### 4.5 Parameter System

Pass custom props to your Composition. They become editable in Remotion Studio's right sidebar:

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
  // Use title and color directly
};
```

---

## 5. Practical Examples

### Example 1: Text Fade-in

The simplest entrance effect — text goes from invisible to visible with a slight upward movement:

```tsx
import { interpolate, useCurrentFrame } from "remotion";

export const TextFadeIn = ({ text = "Hello Remotion" }) => {
  const frame = useCurrentFrame();

  // First 30 frames: opacity 0→1, move up 20px→0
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

### Example 2: Image Slideshow

Use cross-fading to smoothly switch between multiple images:

```tsx
import { Img, interpolate, useCurrentFrame } from "remotion";

const images = [
  "https://picsum.photos/seed/1/1280/720",
  "https://picsum.photos/seed/2/1280/720",
  "https://picsum.photos/seed/3/1280/720",
];

const Slide = ({ src, index }: { src: string; index: number }) => {
  const frame = useCurrentFrame();

  // Each image lasts 60 frames, with 10-frame fade in and out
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

### Example 3: Data Visualization Chart

Use Recharts to create animated bar charts where bars "grow" into view:

```tsx
import { interpolate, useCurrentFrame, spring, useVideoConfig } from "remotion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";

const rawData = [
  { name: "Jan", value: 4000 },
  { name: "Feb", value: 3000 },
  { name: "Mar", value: 2000 },
  { name: "Apr", value: 2780 },
  { name: "May", value: 1890 },
  { name: "Jun", value: 2390 },
];

export const DataChart = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Spring animation for the chart entrance
  const entrance = spring({ frame, fps, config: { damping: 12, stiffness: 80 } });

  // Simulate data "growing": each bar animates in 5 frames apart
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

Full example code is in the [`examples/`](./examples/) directory.

---

## 6. Useful Tools & Libraries

### 6.1 Tailwind CSS v4

Remotion officially supports Tailwind CSS v4 via `@remotion/tailwind-v4`:

```bash
npm install @remotion/tailwind-v4
```

Enable it in `remotion.config.ts`:

```ts
import { Config } from "@remotion/cli/config";
import { enableTailwind } from "@remotion/tailwind-v4";

Config.overrideWebpackConfig((config) => enableTailwind(config));
```

Now you can use Tailwind classes directly in your components (just use `className`, no CSS import needed).

### 6.2 Chart Libraries

| Library | Features | Install |
|---------|----------|---------|
| **Recharts** | Simple, React-native, beginner-friendly | `npm install recharts` |
| **Nivo** | Rich chart types, beautiful, D3-based | `npm install @nivo/bar @nivo/core` |

> Most chart libraries rendered as SVG work perfectly in Remotion. For animations, dynamically modify data with `interpolate`.

### 6.3 FFmpeg

FFmpeg is the underlying video codec tool. Many advanced Remotion features (audio processing, GIF export, transparent videos, etc.) require FFmpeg.

**Installation:**

- **Windows:** Download from [gyan.dev FFmpeg builds](https://www.gyan.dev/ffmpeg/builds/), extract and add `bin` to PATH
- **macOS:** `brew install ffmpeg`
- **Linux:** `sudo apt install ffmpeg`

```bash
# Verify installation
ffmpeg -version
```

### 6.4 Other Recommendations

- **@remotion/google-fonts** — Load Google Fonts into your videos
- **lottie-react** — Play Lottie animations (vector animations from After Effects)
- **three.js / @react-three/fiber** — 3D scene rendering

---

## 7. Claude Code Acceleration

If you use [Claude Code](https://claude.ai/code) (VS Code / JetBrains extension), you can **dramatically boost Remotion development efficiency** with official skills and MCP servers.

### 7.1 Install the Official Remotion Skill Pack

The Remotion team maintains a skill pack with **38 best-practice rules** covering animation, audio, captions, fonts, 3D, maps, and more.

```bash
npx skills add remotion-dev/skills
```

Once installed, Claude Code automatically understands Remotion best practices. Describe your desired video effect in natural language, and the AI generates compliant code.

### 7.2 Configure the @remotion/mcp Server

MCP (Model Context Protocol) allows Claude Code to directly invoke Remotion CLI commands.

Add this to your project's `.claude/mcp.json`:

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

With this configured, Claude Code can:
- List project and Composition information
- Render individual frames or entire videos
- Check if your code follows Remotion conventions

### 7.3 Real-World Impact

With the skill pack + MCP configured, you can talk to Claude Code like this:

> "Create a 5-second motion graphics logo animation with a blue gradient background — the logo bounces in from center with a slight rotation"

Claude Code will generate complete, runnable Component code, launch Remotion Studio for preview, and support real-time edits.

**Efficiency boost:** From manually reading docs and writing boilerplate → one-sentence description → instant preview → iterate — development speed improves 3–5x.

---

## 8. Rendering & Exporting

Once you're satisfied in Remotion Studio, render to MP4 from the command line:

```bash
# Render the entire video
npx remotion render MyComp out/video.mp4

# Specify a frame range
npx remotion render MyComp out/clip.mp4 --frames=0-60

# Specify encoding parameters
npx remotion render MyComp out/video.mp4 --codec=h264 --crf=18

# Render as GIF
npx remotion render MyComp out/demo.gif --codec=gif
```

**Common flags:**

| Flag | Description |
|------|-------------|
| `--codec=h264` | H.264 encoding (best compatibility) |
| `--codec=h265` | H.265 encoding (smaller file size) |
| `--crf=18` | Quality control (0-51, lower = better. 18 is visually lossless) |
| `--scale=0.5` | Scale down render (quick preview at half resolution) |
| `--frames=0-60` | Render only the specified frame range |

Other render targets:

```bash
# Render a single still frame
npx remotion still MyComp out/frame.png --frame=30

# Render a transparent video (requires FFmpeg)
npx remotion render MyComp out/transparent.mov --codec=prores --image-format=PNG
```

---

## 9. Deployment & Sharing

### Method 1: Upload MP4 Directly

The rendered `.mp4` file can be uploaded directly to YouTube, Twitter, Bilibili, or any video platform.

### Method 2: Server-Side Rendering

Use `@remotion/lambda` or `@remotion/renderer` to deploy rendering to a server for API-driven video generation:

```bash
npm install @remotion/lambda
```

Ideal for scenarios requiring dynamic video generation (e.g., user inputs data → generate personalized video).

### Method 3: GitHub Pages Preview

Bundle your Remotion project and deploy to GitHub Pages so others can preview it in the browser:

```bash
npx remotion bundle
# Deploy the build/ directory to GitHub Pages
```

---

## 10. Resources & Community

| Resource | Link |
|----------|------|
| **Official Docs** | [remotion.dev/docs](https://remotion.dev/docs) |
| **API Reference** | [remotion.dev/api](https://remotion.dev/api) |
| **Official Examples** | [github.com/remotion-dev/remotion](https://github.com/remotion-dev/remotion) |
| **Template Marketplace** | [remotion.dev/templates](https://remotion.dev/templates) |
| **Discord** | [remotion.dev/discord](https://remotion.dev/discord) |
| **Twitter/X** | [@remotion](https://x.com/remotion) |

**Recommended reading order:** Official Docs Getting Started → API Reference for `interpolate` / `spring` / `Sequence` → Template Marketplace source code → Discord for Q&A.

---

## FAQ

### Q: Remotion vs After Effects?

AE is a GUI timeline tool; Remotion is code-driven. Remotion's advantages: reusable code logic, batch generation, version control, CI/CD integration, dynamic data binding.

### Q: Rendering is slow — what can I do?

- Lower resolution for testing (`--scale=0.5`)
- Use `--concurrency` for multi-threaded rendering
- Simplify or precompute complex animations

### Q: Can I embed real video/audio files?

Yes. Use the `<Video>` and `<Audio>` components:

```tsx
import { Video, Audio } from "remotion";
<Video src="https://example.com/video.mp4" />
<Audio src="/bgm.mp3" />
```

### Q: How to use CJK fonts?

Place font files in `public/fonts/`, then use `@font-face` in CSS, or use `@remotion/google-fonts` to load CJK-capable Google Fonts (e.g., Noto Sans SC).

---

**License:** MIT — Free to use, modify, and share.
