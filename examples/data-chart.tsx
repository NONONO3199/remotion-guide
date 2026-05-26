import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";

/**
 * 示例 3：数据图表动画
 *
 * 效果：柱状图的柱子依次"长"出来（0→实际值），
 * 整个图表区域带弹簧弹入效果。
 *
 * 依赖：npm install recharts
 */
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

  // 整体弹入效果
  const entrance = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 80 },
  });

  // 每个柱子在对应的帧区间内从 0 增长到实际值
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
