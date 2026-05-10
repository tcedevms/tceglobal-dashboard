"use client";

import { formatUSD } from "@/lib/utils";
import React from "react";

export type TableColumn<T> = {
  key: keyof T;
  label: string;
  align?: "left" | "center" | "right";
  render?: (value: T[keyof T], row: T) => React.ReactNode;
  isTotal?: boolean;
};

type TableProps<T> = {
  columns: readonly TableColumn<T>[];
  data: readonly T[];
  emptyMessage?: string;
  handleNavigate?: (row: T) => void;
  totalOverrides?: Partial<Record<keyof T, number>>;
};

const Table = <T extends Record<string, any>>({
  columns,
  data,
  totalOverrides,
  emptyMessage = "Aucune donnée disponible",
  handleNavigate,
}: TableProps<T>) => {
  const totals = React.useMemo(() => {
    const result: Record<string, number> = {};

    columns.forEach((col) => {
      if (col.isTotal) {
        result[String(col.key)] = data.reduce(
          (sum, row) => sum + Number(row[col.key] ?? 0),
          0,
        );
      }
    });

    return result;
  }, [columns, data]);

  return (
    <div className="w-full overflow-x-auto rounded-xl">
      <table className="w-full border-collapse text-sm text-gray-600">
        {/* TABLE HEAD */}
        <thead>
          <tr className="border-b border-gray-20">
            {columns.map((col) => {
              let label = col.label;
              if (col.key === "departmentName") {
                label = "Direction";
              } else if (col.key === "departmentCode") {
                label = "CODE DE DIRECTION";
              }
              return (
                <th
                  key={String(col.key)}
                  className={`px-4 py-3 text-md font-bold uppercase tracking-wide text-black
                  ${
                    col.align === "center"
                      ? "text-center"
                      : col.align === "right"
                        ? "text-right"
                        : "text-left"
                  }`}
                >
                  {label}
                </th>
              );
            })}
          </tr>
        </thead>

        {/* TABLE BODY */}
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-6 text-center text-gray-600"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                onClick={() => handleNavigate?.(row)}
                className={`
    cursor-pointer
    border-b border-gray-100
    transition-colors`}
              >
                {columns.map((col) => (
                  <td
                    key={String(col.key)}
                    className={`px-4 py-3 font-semibold
                      ${
                        col.align === "center"
                          ? "text-center"
                          : col.align === "right"
                            ? "text-right"
                            : "text-left"
                      }`}
                  >
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
        {data.length > 0 && (
          <tfoot>
            <tr className="border-t-2 border-gray-300 bg-gray-50">
              {columns.map((col, index) => {
                return(
                <td
                  key={String(col.key)}
                  className={`px-4 py-3 font-bold text-black
            ${
              col.align === "center"
                ? "text-center"
                : col.align === "right"
                  ? "text-right"
                  : "text-left"
            }`}
                >
                  {index === 0
                    ? "TOTAL"
                    : col.isTotal
                      ? formatUSD(
                          totalOverrides?.[col.key] ??
                            totals[String(col.key)] ??
                            0,
                        )
                      : "-"}
                </td>
              )})}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
};

export default Table;
