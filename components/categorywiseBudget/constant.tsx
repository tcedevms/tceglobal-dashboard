import { formatUSD } from "@/lib/utils";

export const mapCategoryToPieData = (
  categories: any[],
  summary: any
) => {
  if (!categories?.length || !summary?.totalBudget) return [];

  const totalBudget = summary.totalBudget;

  return categories
    .filter((cat) => cat.totalBudget > 0)
    .map((cat) => {
      const value =
        totalBudget > 0
          ? Number(((cat.totalBudget / totalBudget) * 100).toFixed(2))
          : 0;

      const spendPercentage =
        cat.totalBudget > 0
          ? Number(((cat.realisation / cat.totalBudget) * 100).toFixed(2))
          : 0;

      return {
        name: cat.categoryName,           // Pie label
        value,                             // % of TOTAL budget
        departmentBudget: cat.totalBudget,
        departmentSpend: cat.realisation,
        spendPercentage,
      };
    });
};


export const addNumbersSafely = (
  a: number | string | null | undefined,
  b: number | string | null | undefined
): string => {
  const numA = typeof a === "number" ? a : Number(a) || 0;
  const numB = typeof b === "number" ? b : Number(b) || 0;
  const sumofThenumber=numA+numB
const value= formatUSD(sumofThenumber)
return value
 
};

export const getDepartmentRealisationPercentagePieData = (
  categoryData: any[],
  categoryName: string
) => {
  const category = categoryData.find(
    (cat) => cat.categoryName === categoryName
  );

  if (!category || !category.realisation || !Array.isArray(category.departments)) {
    return [];
  }

  const totalRealisation = Number(category.realisation);

  if (totalRealisation === 0) return [];

  return category.departments
    .filter((dept: any) => Number(dept.realisation) > 0)
    .map((dept: any) => {
      const deptRealisation = Number(dept.realisation);
      const percentage = (deptRealisation / totalRealisation) * 100;

      return {
        name: dept.departmentName,
        value: Number(percentage.toFixed(2)), // 👈 percentage for pie
        realisation: deptRealisation,          // 👈 extra info if needed
      };
    });
};

