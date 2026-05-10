import { calculatePercentageofbudget } from "@/lib/utils";
import { ReportRow } from "./interface";

export type BudgetPieChartData = {
  name: string;             
  value: number;                
  departmentBudget: number;     
  departmentSpend: number;      
  spendPercentage: number;      
};
export type DepartmentApiRow = {
  departmentCode: string;
  realisation: number;
};

export type DepartmentRealisationData = {
  departmentCode: string;
  realisation: number;
};
export const getDepartmentBudgetShareData = (
  data: ReportRow[],
  totalAnnualBudget: number
): BudgetPieChartData[] => {
  const departmentMap = new Map<
    string,
    { budget: number; spend: number }
  >();

  // Aggregate per department
  data.forEach((item) => {
    const dept = item.departmentCode;

    if (!departmentMap.has(dept)) {
      departmentMap.set(dept, {
        budget: item.budget ?? 0,
        spend: item.realisation ?? 0,
      });
    } else {
      const totals = departmentMap.get(dept)!;
      totals.budget += item.budget ?? 0;
      totals.spend += item.realisation ?? 0;
    }
  });

  //  Convert to chart-ready data
  return Array.from(departmentMap.entries()).map(
    ([departmentCode, totals]) => {
      const budgetSharePercentage =
        totalAnnualBudget > 0
          ? Math.round((totals.budget / totalAnnualBudget) * 100)
          : 0;

      const spendPercentage =
        totals.budget > 0
          ? Math.round((totals.spend / totals.budget) * 100)
          : 0;

      return {
        name: departmentCode,
        value: budgetSharePercentage,      
        departmentBudget: totals.budget,
        departmentSpend: totals.spend,
        spendPercentage,        
      };
    }
  );
};


export const getDepartmentPieChartData = (
  departmentData: {
    departmentCode: string;
    realisation: number;
    budget: number;
  }[]
): BudgetPieChartData[] => {
  // Sum all department realisations
  const totalRealisation = departmentData.reduce(
    (sum, item) => sum + (item.realisation ?? 0),
    0
  );

  //  Build pie chart data
  return departmentData
    .filter(item => (item.realisation ?? 0) > 0) // remove 0 slices
    .map(item => {
      const realisation = item.realisation ?? 0;

      const percentage =
        totalRealisation > 0
          ? (realisation / totalRealisation) * 100
          : 0;

      return {
        name: item.departmentCode,
        value: Number(percentage.toFixed(2)),
        departmentBudget: item.budget ?? 0,
        departmentSpend: realisation,
        spendPercentage: Number(percentage.toFixed(2)),
      };
    });
};


export const getCategoryRealisationPieChartData = (
  categories: {
    categoryName: string;
    totalBudget?: number;
    realisation?: number;
  }[]
): BudgetPieChartData[] => {

  const totalRealisation = categories.reduce(
    (sum, category) => sum + (category.realisation ?? 0),
    0
  );


  return categories
    .filter(category => (category.realisation ?? 0) > 0) 
    .map(category => {
      const realisation = category.realisation ?? 0;

      const percentage =
        totalRealisation > 0
          ? (realisation / totalRealisation) * 100
          : 0;

      return {
        name: category.categoryName,
        value: Number(percentage.toFixed(2)), // Pie value
        departmentBudget: category.totalBudget ?? 0,
        departmentSpend: realisation,
        spendPercentage: Number(percentage.toFixed(2)),
      };
    });
};



