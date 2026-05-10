import { formatUSD } from "@/lib/utils";
import { TableColumn } from "../sharedComponents/Table";

export type HrSalaryRow = {
  departmentName: string;
  hrSalaryBudget: number;
  hrSalaryRealisation: number;
  id: number
  departmentCode: string,
  utilisation: number;
};

export const hrSalaryColumns: readonly TableColumn<HrSalaryRow>[] = [
  {
    key: "departmentName",
    label: "Department",
    align: "left",
  },
  {
    key: "departmentCode",
    label: "Department Code",
    align: "left",
  },
  {
    key: "hrSalaryBudget",
    label: "Salary Budgeted",
    align: "right",
    isTotal: true,
    render: (value) => formatUSD(Number(value)),
  },
  {
    key: "hrSalaryRealisation",
    label: "Realization",
    align: "right",
    isTotal: true,
    render: (value) => formatUSD(Number(value)),
  },
  {
    key: "utilisation",
    label: "Percentage %",
    align: "center",
    render: (_value, row) => {
      const percentage =
        row.hrSalaryBudget === 0
          ? 0
          : Math.round(
            (row.hrSalaryRealisation / row.hrSalaryBudget) * 100
          );

      return `${percentage}%`;
    },
  },
];

