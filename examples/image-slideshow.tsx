import { Img, interpolate, useCurrentFrame } from "remotion";

/**
 * 示例 2：图片幻灯片
 *
 * 效果：多张图片依次切换，每张持续 60 帧。
 * 前后 10 帧做渐变过渡，实现平滑的淡入淡出。
 */
const images = [
  "https://picsum.photos/seed/1/1280/720",
  "https://picsum.photos/seed/2/1280/720",
  "https://picsum.photos/seed/3/1280/720",
];

const SLIDE_DURATION = 60;   // 每张图持续 60 帧
const FADE_DURATION = 10;    // 淡入淡出各 10 帧

const Slide = ({ src, index }: { src: string; index: number }) => {
  const frame = useCurrentFrame();
  const start = index * SLIDE_DURATION;
  const end = (index + 1) * SLIDE_DURATION;

  const opacity = interpolate(
    frame,
    [start, start + FADE_DURATION, end - FADE_DURATION, end],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <div style={{ position: "absolute", inset: 0, opacity }}>
      <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  );
};

export const ImageSlideshow = () => {
  return (
    <div style={{ flex: 1, background: "#000" }}>
      {images.map((src, i) => (
        <Slide key={i} src={src} index={i} />
      ))}
    </div>
  );
};
