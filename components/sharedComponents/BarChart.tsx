import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  LabelList,
  Tooltip
} from "recharts";
import { CustomBarTooltip } from "./CustomToolTip";
import { formatUSD } from "@/lib/utils";

const BudgetSalaryBarChart = ({ salaryData }: any) => {
  return (
    <ResponsiveContainer width={220} height={360}>
      <BarChart
        data={[salaryData]}
        margin={{ top: 20, right: 20, left: 10, bottom: 20 }}
      >
        <XAxis dataKey="name" />
        <YAxis hide />

        {/* ✅ TOOLTIP */}
        <Tooltip content={<CustomBarTooltip />} />

        <Bar dataKey="budget" stackId="a" fill="#3b82f6">
          <LabelList
            dataKey="budget"
            position="center"
            fill="#ffffff"
            formatter={(v: number) => formatUSD(v)}
          />
        </Bar>

        <Bar dataKey="salary" stackId="a" fill="#9ca3af">
          <LabelList
            dataKey="salary"
            position="center"
            fill="#ffffff"
            formatter={(v: number) =>formatUSD(v)}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};


export default BudgetSalaryBarChart;
