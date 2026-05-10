"use client";

import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  ReferenceLine,
  LabelList,
} from "recharts";

type Props = {
  data: {
    month: string;
    budget: number;
    realisation: number;
    percentage: number;
  }[];
};

const OOBComboChart = ({ data }: Props) => {
  /* ---------- CENTERED % LABEL ---------- */
  const CenteredLineLabel = ({ x, y, value }: any) => {
    if (value == null) return null;

    const text = `${value}%`;
    const padding = 8;
    const width = text.length * 8;

    return (
      <g style={{ pointerEvents: "none" }}>
        <rect
          x={x - width / 2 - padding}
          y={y - 28}
          rx={6}
          ry={6}
          width={width + padding * 2}
          height={22}
          fill="#f1c232"
        />
        <text
          x={x}
          y={y - 14}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#ffffff"
          fontSize={13}
          fontWeight="bold"
        >
          {text}
        </text>
      </g>
    );
  };

  return (
    <ResponsiveContainer width="100%" height={420}>
      <ComposedChart data={data} margin={{ top: 20, right: 40, left: 20, bottom: 20 }}>
        <CartesianGrid vertical={false} />

        {/* X AXIS */}
        <XAxis dataKey="month" />

        {/* LEFT Y – AMOUNT */}
        <YAxis
          yAxisId="left"
          tickFormatter={(v) => `${(v / 1_000_000).toFixed(1)}M`}
        />

        {/* RIGHT Y – % */}
        <YAxis
          yAxisId="right"
          orientation="right"
          tickFormatter={(v) => `${v}%`}
        />

        <Tooltip />
        <Legend />

        {/* BUDGET BAR */}
        <Bar
          yAxisId="left"
          dataKey="budget"
          fill="#4f6fbf"
          name="Budget"
        >
          <LabelList
            position="inside"
            fill="#ffffff"
            formatter={(v: number) => `${Math.round(v / 1000)}K`}
          />
        </Bar>

        {/* REALISATION BAR */}
        <Bar
          yAxisId="left"
          dataKey="realisation"
          fill="#e07a2f"
          name="Réalisation"
        >
          <LabelList
            position="top"
            formatter={(v: number) => `${Math.round(v / 1000)}K`}
          />
        </Bar>

        {/* % LINE */}
        <Line
          yAxisId="right"
          type="monotone"
          dataKey="percentage"
          stroke="#f1c232"
          strokeWidth={3}
          dot={{ r: 4 }}
          name="Taux de réalisation"
        >
          <LabelList content={<CenteredLineLabel />} />
        </Line>

        {/* TARGET LINE (OPTIONAL) */}
        <ReferenceLine
          yAxisId="right"
          y={80}
          stroke="green"
          strokeDasharray="4 4"
          label={{ value: "Objectif 80%", position: "insideBottomLeft" }}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
};

export default OOBComboChart;
