"use client";

import { formatUSD } from "@/lib/utils";
import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

/* -------------------- TYPES -------------------- */
type PieData = {
  name: string; // Department name
  value: number; // % of TOTAL annual budget
  departmentBudget: number;
  departmentSpend: number;
  spendPercentage: number;
};

type BudgetPieChartProps = {
  data: PieData[];
  title?: string;
  description?: string;
  type?: string;
  className?: string;
  showDataType?: string;
  size?: number;
};

/* -------------------- COLORS -------------------- */
const COLORS = ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"];

/* -------------------- CUSTOM TOOLTIP (UNCHANGED) -------------------- */
const CustomTooltip = ({
  active,
  payload,
  type,
  showDataType,
}: {
  active?: boolean;
  payload?: any[];
  type?: string;
  showDataType?: string;
}) => {
  if (!active || !payload || !payload.length) return null;

  const data: PieData = payload[0].payload;

  return (
    <div className="bg-white text-black text-sm rounded-lg px-4 py-3 shadow-lg border border-gray-200">
      <p className="font-semibold mb-2">{data.name}</p>

      {showDataType === "percentage" ? (
        <p>
          📊 Valeur : <span className="font-medium">{data.value}%</span>
        </p>
      ) : type === "categorywisedata" ? (
        <p>
          Part de la réalisation{" "}
          <span className="font-medium">{data.value}%</span>
        </p>
      ) : (
        <>
          <p>
            📊 Part du budget total :{" "}
            <span className="font-medium">{data.value}%</span>
          </p>

          <p>
            💰 Budget alloué :{" "}
            <span className="font-medium">
              ${data.departmentBudget?.toLocaleString("en-US")}
            </span>
          </p>

          <p>
            💸 Dépenses :{" "}
            <span className="font-medium">
              ${data.departmentSpend?.toLocaleString("en-US")}
            </span>
          </p>

          <p>
            🔄 Consommation du budget :{" "}
            <span className="font-medium">{data.spendPercentage}%</span>
          </p>
        </>
      )}
    </div>
  );
};

/* -------------------- COMPONENT -------------------- */
const BudgetPieChart: React.FC<BudgetPieChartProps> = ({
  data,
  title,
  description,
  type,
  size = 160,
  className = "",
  showDataType = "",
}) => {
  const isPercentage = showDataType === "percentage";

  return (
    <div
      className={`
        w-full h-full
        rounded-xl
        bg-white
        shadow-lg
        p-4
        flex flex-col
        overflow-hidden
        ${className}
      `}
    >
      {/* Title */}
      {title && <h2 className="text-lg font-bold text-center mb-1">{title}</h2>}

      {/* Subtitle */}
      {description && (
        <p className="text-xs text-gray-500 text-center mb-2">{description}</p>
      )}

      <div className="flex-1 w-full overflow-hidden">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="45%"
              outerRadius={size-10}
              innerRadius={80}
              paddingAngle={4}
              dataKey="value"
              label={({ name, value }) =>
                value >= 1
                  ? `${name} • ${
                      isPercentage
                        ? `${value}%`
                        : type === "realization"
                          ? formatUSD(value)
                          : `${value}%`
                    }`
                  : ""
              }
              labelLine={false}
            >
              {data.map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>

            <Tooltip
              content={
                <CustomTooltip type={type} showDataType={showDataType} />
              }
            />

            <Legend
              verticalAlign="bottom"
              iconType="circle"
                height={30}
              formatter={(value) => (
                <span className="text-gray-700 text-xs">{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default BudgetPieChart;
