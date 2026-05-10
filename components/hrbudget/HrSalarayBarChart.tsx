"use client";

import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import { formatUSD } from "@/lib/utils";
import { Loader } from "../sharedComponents/Loader";

export type HrSalaryRow = {
  id: number;
  departmentName: string;
  departmentCode: string;
  hrSalaryBudget: number;
  hrSalaryRealisation: number;
};

type Props = {
  data: HrSalaryRow[];
  isLoading?: boolean;
  compact?: boolean;
};

const HrSalaryBarChart = ({ data, isLoading, compact = false }: Props) => {
  const cleanedData = useMemo(
    () =>
      data.filter(
        (d) =>
          d.departmentName &&
          d.departmentName !== "0" &&
          d.departmentName !== "Departement"
      ),
    [data]
  );

  return (
    <div className={`bg-white rounded-xl shadow-md p-4 ${compact ? 'h-full' : ''}`}>
      {isLoading ? (
        <Loader />
      ) : (
        <>
          <h2 className={`font-semibold text-black mb-4 ${compact ? 'text-sm' : 'text-lg'}`}>
            Budget salarial RH vs Réalisation
          </h2>

          {/*Horizontal scroll for many departments */}
          <div className="w-full overflow-x-auto h-full">
            <div className={`${compact ? 'min-w-[100%] h-[400px]' : 'min-w-[1200px] h-[360px]'}`}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={cleanedData}
                  margin={{ top: 20, right: 20, left: 30, bottom: 100 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />

                  {/*Force all department labels to show */}
                  <XAxis
                    dataKey="departmentName"
                    interval={0}
                    angle={-35}
                    textAnchor="end"
                    height={80}
                    tick={{ fontSize: 12 }}
                  />

                  <YAxis
                    tickFormatter={(value) => formatUSD(Number(value))}
                    width={120}
                    tick={{ fontSize: 11 }}
                  />

                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (!active || !payload || !payload.length) return null;

                      return (
                        <div className="bg-white border border-gray-300 rounded-md p-2 text-sm shadow">
                          <p className="font-semibold mb-1 text-gray-600">
                            Département : {label}
                          </p>

                          {payload.map((item) => (
                            <p key={item.dataKey} style={{ color: item.color }}>
                              {item.name} : {formatUSD(Number(item.value))}
                            </p>
                          ))}
                        </div>
                      );
                    }}
                  />


                  <Legend
                    wrapperStyle={{ paddingTop: 40, paddingBottom: 10 }}
                    verticalAlign="bottom"
                  />

                  {/*  Budget RH (color unchanged) */}
                  <Bar
                    dataKey="hrSalaryBudget"
                    name="Budget salarial RH"
                    fill="#16a34a"
                    barSize={18}
                    minPointSize={3}
                  />

                  {/*  Réalisation RH (color unchanged) */}
                  <Bar
                    dataKey="hrSalaryRealisation"
                    name="Réalisation salariale RH"
                    fill="#dc2626"
                    barSize={18}
                    minPointSize={3}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default HrSalaryBarChart;
