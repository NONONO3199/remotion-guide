import { interpolate, useCurrentFrame } from "remotion";

/**
 * 示例 1：文字淡入动画
 *
 * 效果：文字从透明到显现，同时从下方 20px 滑入。
 * 前 30 帧完成动画，之后保持最终状态。
 */
export const TextFadeIn = ({ text = "Hello Remotion" }) => {
  const frame = useCurrentFrame();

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
          fontWeight: "bold",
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
