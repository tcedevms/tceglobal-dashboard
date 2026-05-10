"use client";

import { formatUSD } from "@/lib/utils";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";

type ActivityChartProps = {
  data: {
    activity: string;
    budget: number;
    realisation: number;
  }[];
};

const ActivityVsRealisationChart = ({ data }: ActivityChartProps) => {
  return (
    <div className="bg-white/70 backdrop-blur-sm rounded-2xl border border-gray-100/60 shadow-sm w-full h-[700px] overflow-hidden">
      <div className="px-5 pt-5 pb-3 border-b border-gray-100/70">
        <h3 className="text-base md:text-lg font-bold text-gray-900 leading-tight">
          Budget vs Réalisation par activité
        </h3>
        <p className="text-xs text-gray-600">
          Comparatif du budget alloué et du réalisé par activité
        </p>
      </div>

      <div className="p-4 h-[calc(700px-72px)]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 20, right: 30, left: 80, bottom: 140 }}
          >
            <Bar
              dataKey="budget"
              name="Budget"
              fill="#3b82f6"
              radius={[4, 4, 0, 0]}
            />

            <Bar
              dataKey="realisation"
              name="Réalisation"
              fill="#22c55e"
              radius={[4, 4, 0, 0]}
            />
            <CartesianGrid vertical={false} strokeDasharray="3 3" />

            <XAxis
              dataKey="activity"
              interval={0}
              angle={-45}
              textAnchor="end"
              height={160}
            />

            <YAxis tickFormatter={(v) => formatUSD(v)} />

            <Tooltip
              formatter={(value: number) => formatUSD(value)}
            />

            <Legend />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ActivityVsRealisationChart;
