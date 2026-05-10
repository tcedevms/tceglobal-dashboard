"use client";

import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  LabelList,
} from "recharts";

type ChartRow = {
  department: string;
  budget: number;
  realisation: number;
  percentage: number;
};

type Props = {
  data: ChartRow[];
};

const DepartmentBudgetChart = ({ data }: Props) => {
  return (
    <div className="bg-white rounded-xl shadow-md w-full h-[450px] p-4">
      <h3 className="text-center font-semibold mb-4 text-gray-800 pt-1">
        Budget vs Réalisation par direction
      </h3>

      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
          margin={{ top: 20, right: 40, left: 80, bottom: 80 }}
        >
          <CartesianGrid vertical={false} strokeDasharray="3 3" />

          {/* X Axis */}
          <XAxis
            dataKey="department"
            angle={-30}
            textAnchor="end"
            interval={0}
            height={90}
          />

          {/* Left Y Axis – Amount */}
          {/* Left Y Axis – Amount */}
          <YAxis
            yAxisId="left"
            width={70}
            tickFormatter={(v) => v.toLocaleString()}
          />

          {/* Right Y Axis – Percentage */}
          <YAxis
            yAxisId="right"
            orientation="right"
            domain={[0, 100]}
            tickFormatter={(v) => `${v}%`}
          />


          <Tooltip
            formatter={(value: number, name: string) => {
              if (name === "percentage") return [`${value}%`, "Pourcentage"];
              return [value.toLocaleString(), name];
            }}
          />

          <Legend />

          {/* Budget Bar */}
          <Bar
            yAxisId="left"
            dataKey="budget"
            name="Budget"
            fill="#3b82f6"
            radius={[4, 4, 0, 0]}
          />

          {/* Realisation Bar */}
          <Bar
            yAxisId="left"
            dataKey="realisation"
            name="Réalisation"
            fill="#22c55e"
            radius={[4, 4, 0, 0]}
          />

          {/* Percentage Line */}
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="percentage"
            name="% Réalisé"
            stroke="#f59e0b"
            strokeWidth={2}
            dot={{ r: 4 }}
          >
            <LabelList
              dataKey="percentage"
              position="top"
              formatter={(v: number) => `${v}%`}
            />
          </Line>
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DepartmentBudgetChart;
