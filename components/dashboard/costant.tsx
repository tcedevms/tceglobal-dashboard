import { calculatePercentageofbudget, formatUSD } from "@/lib/utils";
import { AnnualBudgetApiResponse, ReportRow } from "../../utils/interface";
import { addNumbersSafely } from "../categorywiseBudget/constant";

/* ----------------------------------
 * TABLE COLUMNS (TYPE SAFE)
 * ---------------------------------- */
const getPercentageBadgeClass = (value: number) => {
  if (value >= 90) return "bg-red-600 text-white";
  if (value >= 80) return "bg-orange-500 text-white";
  return "bg-green-500 text-white";
};

export const columns: readonly {
  key: keyof ReportRow;
  label: string;
  align?: "left" | "center" | "right";
  render?: (value: any, row: ReportRow) => React.ReactNode;
  isTotal?: boolean;
}[] = [
    { key: "departmentName", label: "DIRECTION" },
    { key: "departmentCode", label: "CODE DE DIRECTION" },

    {
      key: "budget",
      label: "Budget",
      align: "right",
      isTotal: true,
    render: (_, row) => {
    const totalBudget =addNumbersSafely(row.hr,row.budget);
    return totalBudget
  },
    },
    {
      key: "realisation",
      label: "Réalisation",
      align: "right",
      isTotal: true,
      render: (value) => formatUSD(Number(value)),
    },
    {
      key: "percentage",
      label: "Pourcentage (%)",
      align: "center",
      render: (_, row) => {
        const percentage = calculatePercentageofbudget(
          Number(row.realisation),
          Number(row.budget)
        );

        return (
          <span
            className={`
          inline-flex items-center justify-center
          min-w-[56px]
          px-2 py-1
          rounded-md
          text-sm font-bold
          ${getPercentageBadgeClass(percentage)}
        `}
          >
            {percentage}%
          </span>
        );
      },
    },

  ];


export const Cviarcolumns: readonly {
  key: keyof ReportRow;
  label: string;
  align?: "left" | "center" | "right";
  render?: (value: any, row: ReportRow) => React.ReactNode;
  isTotal?: boolean;
}[] = [
  {
    key: "departmentName",
    label: "Département",
  },
  {
    key: "departmentCode",
    label: "Code du département",
  },
  {
    key: "budget",
    label: "Budget",
    align: "right",
    isTotal: true,
    render: (value: number) => formatUSD(Number(value)),
  },
  {
    key: "realisation",
    label: "Réalisation",
    align: "right",
    isTotal: true,
    render: (value: number) => formatUSD(Number(value)),
  },
  {
    key: "percentage",
    label: "Pourcentage (%)",
    align: "center",
    render: (_: any, row: ReportRow) => {
      const percentage = calculatePercentageofbudget(
        Number(row.realisation),
        Number(row.budget)
      );

      return (
        <span
          className={`
            inline-flex items-center justify-center
            min-w-[56px]
            px-2 py-1
            rounded-md
            text-sm font-bold
            ${getPercentageBadgeClass(percentage)}
          `}
        >
          {percentage}%
        </span>
      );
    },
  },
];
/* ----------------------------------
 * DUMMY DEPARTMENTS (MASTER LIST)
 * ---------------------------------- */
export type Department = {
  id: number | string;
  code: string
  name: string;
};




/* ----------------------------------
 * HELPERS
 * ---------------------------------- */


/* ----------------------------------
 * ANNUAL BUDGET DUMMY API RESPONSE
 * ---------------------------------- */
export const annualBudgetApiData: AnnualBudgetApiResponse = {
  totalAnnualAlldepartment: 0,

  pagination: {
    page: 0,
    pageSize: 10,
    totalItems: 7,
    totalPages: 1,
  },

  departmentData: [
    
  ],
};


type DepartmentApiRow = {
  departmentCode: string;
  departmentName: string;
  budget: number;
  realisation: number;
};

export const mapDepartmentChartData = (
  data: DepartmentApiRow[]
) => {
  return data
    .filter(d => d.budget > 0) // optional: remove zero-budget departments
    .map(d => ({
      department: d.departmentCode,
      budget: d.budget,
      realisation: d.realisation,
      percentage: d.budget
        ? Math.round((d.realisation / d.budget) * 100)
        : 0,
    }));
};
