"use client";

import React, { useMemo, useEffect, useState } from "react";
import YearlyBudgetTable from "./YearlyBudget";
import dynamic from "next/dynamic";

const BudgetPieChart = dynamic(() => import("../sharedComponents/PieChart"), {
  ssr: false,
});
import { getCategoryList, getCategoryWiseData } from "@/lib/request";
import {
  getDepartmentRealisationPercentagePieData,
  mapCategoryToPieData,
} from "./constant";
import Dropdown from "../sharedComponents/DropDown";
import { getCategoryRealisationPieChartData } from "./../../utils/chart";
import { formatUSD } from "@/lib/utils";
import { ChartModal } from "../sharedComponents/ChartModal";
import { useBudgetAllowedDepartments } from "@/lib/moduleVerifier";

const CategoryBudget = () => {
  const budgetAllowedDepartments = useBudgetAllowedDepartments();
  const [categoryList, setCategoryList] = React.useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = React.useState<string>(""); // empty initially
  const [categoryData, setCategoryData] = React.useState<any[]>([]);
  const [summary, setSummary] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(false);
  const [openChart, setOpenChart] = useState<null | {
    data: any;
    title: string;
    description: string;
    type?: string;
    showDataType?: string;
    size?: number
  }>(null);
  useEffect(() => {
    const listOfDepartment = async () => {
      try {
        const departmentData = await getCategoryList();
        const normalized = Array.isArray(departmentData)
          ? departmentData
          : (departmentData?.data ?? []);

        setCategoryList(Array.isArray(normalized) ? normalized : []);
      } catch (error) {
        console.log(error);
      }
    };
    listOfDepartment();
  }, []);
  useEffect(() => {
    const fetchCategoryBudget = async () => {
      try {
        setLoading(true);

        const data = await getCategoryWiseData({
          categoryId: selectedCategory,
        });

        const categories = Array.isArray(data?.categories)
          ? data.categories
          : (data?.data?.categories ?? []);
        const normalizedCategories = Array.isArray(categories)
          ? categories
          : [];
        const normalizedSummary = data?.summary ?? data?.data?.summary ?? null;

        setCategoryData(normalizedCategories);
        setSummary(normalizedSummary);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryBudget();
  }, [selectedCategory]);

  const normalize = React.useCallback((value: unknown): string => {
    if (typeof value !== "string") return "";
    return value
      .toUpperCase()
      .normalize("NFKD")
      .replace(/[^A-Z0-9]+/g, "");
  }, []);

  const filteredCategoryData = useMemo(() => {
    if (typeof budgetAllowedDepartments === "undefined") return [];
    if (!budgetAllowedDepartments) return categoryData;
    if (!Array.isArray(categoryData)) return [];

    return categoryData.map((cat) => {
      const departments = Array.isArray(cat?.departments) ? cat.departments : [];
      const scopedDepartments = departments.filter((d: any) => {
        const codeKey = normalize(d?.departmentCode);
        const nameKey = normalize(d?.departmentName);
        return budgetAllowedDepartments.has(codeKey) || budgetAllowedDepartments.has(nameKey);
      });

      return {
        ...cat,
        departments: scopedDepartments,
      };
    });
  }, [categoryData, budgetAllowedDepartments, normalize]);

  const filteredSummary = useMemo(() => {
    if (typeof budgetAllowedDepartments === "undefined") return null;
    if (!budgetAllowedDepartments) return summary;
    if (!summary) return summary;

    const categories = Array.isArray(filteredCategoryData)
      ? filteredCategoryData
      : [];

    const totalBudget = categories.reduce(
      (s, c: any) => s + Number(c?.totalBudget ?? c?.budget ?? 0),
      0,
    );
    const totalRealisation = categories.reduce(
      (s, c: any) => s + Number(c?.realisation ?? 0),
      0,
    );

    return {
      ...summary,
      totalBudget,
      totalRealisation,
    };
  }, [budgetAllowedDepartments, filteredCategoryData, summary]);

  const categoryPieData = useMemo(() => {
    if (!filteredSummary) return [];
    return mapCategoryToPieData(filteredCategoryData, filteredSummary);
  }, [filteredCategoryData, filteredSummary]);

  const categoryOptions = useMemo(() => {
    if (!Array.isArray(categoryList) || categoryList.length === 0) {
      return [{ label: "Sélectionner une catégorie", value: "" }];
    }

    return [
      { label: "Sélectionner une catégorie", value: "" },
      ...categoryList.map((cat) => ({
        label: cat.name,
        value: String(cat.id),
      })),
    ];
  }, [categoryList]);

  const categoryRealisationPieData =
    getCategoryRealisationPieChartData(filteredCategoryData);
  const operationRealisationPieData = useMemo(() => {
    return getDepartmentRealisationPercentagePieData(filteredCategoryData, "Operation");
  }, [filteredCategoryData]);

  const fonctionnementRealisationPieData = useMemo(() => {
    return getDepartmentRealisationPercentagePieData(
      filteredCategoryData,
      "Fonctionnement",
    );
  }, [filteredCategoryData]);

  return (
    <div className="w-full">
      {/* 🔹 SCALED CONTENT (charts, tables, etc.) */}
      <div className="origin-top-left scale-[0.9] w-[112%]">
        <div className="mb-6 flex items-start justify-between gap-4 relative z-[80]">
          <div className="inline-flex flex-col gap-0.5 bg-white/70 backdrop-blur-sm rounded-xl border border-gray-100/50 px-5 py-4 shadow-sm">
            <h1 className="text-gray-900 text-2xl md:text-3xl font-extrabold leading-tight">
              Budget par catégorie
            </h1>
            <p className="text-[12px] text-gray-600">
              Analyse et répartition du budget et de la réalisation
            </p>
          </div>

          <div className="flex justify-end">
            <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-100/50 px-3 py-2 shadow-sm">
              <Dropdown
                value={selectedCategory}
                options={categoryOptions}
                onChange={setSelectedCategory}
                variant="light"
              />
            </div>
          </div>
        </div>

        {filteredSummary && (filteredSummary?.totalBudget || filteredSummary?.totalRealisation) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div className="rounded-2xl border border-white/20 bg-white/20 backdrop-blur-sm p-4 shadow-sm">
              <p className="text-[11px] text-gray-700">Budget total</p>
              <p className="text-2xl font-extrabold tracking-tight text-gray-900">
                {Number.isFinite(Number(filteredSummary?.totalBudget))
                  ? formatUSD(Number(filteredSummary?.totalBudget))
                  : filteredSummary?.totalBudget ?? "—"}
              </p>
            </div>

            <div className="rounded-2xl border border-white/20 bg-white/20 backdrop-blur-sm p-4 shadow-sm">
              <p className="text-[11px] text-gray-700">Réalisation totale</p>
              <p className="text-2xl font-extrabold tracking-tight text-gray-900">
                {Number.isFinite(Number(filteredSummary?.totalRealisation))
                  ? formatUSD(Number(filteredSummary?.totalRealisation))
                  : filteredSummary?.totalRealisation ?? "—"}
              </p>
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-white/20 bg-white/10 backdrop-blur-sm p-4 shadow-sm">
          <YearlyBudgetTable categoryData={filteredCategoryData} loading={loading} />
        </div>

        {!loading && categoryPieData.length > 0 && (
          <>
            {/* TOP TWO CHARTS */}
            <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div
                onClick={() =>
                  setOpenChart({
                    data: categoryPieData,
                    title: "Repartition du budget par categorie",
                    description: "Part du budget total par catégorie",
                  })
                }
                className="cursor-pointer rounded-2xl border border-white/20 bg-white/10 backdrop-blur-sm p-4 shadow-sm min-h-[640px]"
              >
                <BudgetPieChart
                  data={categoryPieData}
                  title="Repartition du budget par categorie"
                  description="Part du budget total par catégorie"
                />
              </div>

              <div
                onClick={() =>
                  setOpenChart({
                    data: categoryRealisationPieData,
                    title: "Réalisation par catégorie",
                    description: "Part de la réalisation totale par catégorie",
                    type: "realization",
                    showDataType: "percentage",
                  })
                }
                className="cursor-pointer rounded-2xl border border-white/20 bg-white/10 backdrop-blur-sm p-4 shadow-sm min-h-[640px]"
              >
                <BudgetPieChart
                  type="realization"
                  showDataType="percentage"
                  data={categoryRealisationPieData}
                  title="Réalisation par catégorie"
                  description="Part de la réalisation totale par catégorie"
                />
              </div>
            </div>

            {/* CATEGORY WISE */}
            <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-2">
              <div
                onClick={() =>
                  setOpenChart({
                    data: operationRealisationPieData,
                    title: "Réalisation – Opération",
                    description:
                      "Pourcentage de la réalisation par département",
                    type: "categorywisedata",
                    size: 140,
                  })
                }
                className="cursor-pointer rounded-2xl border border-white/20 bg-white/10 backdrop-blur-sm p-2 shadow-sm min-h-[440px]"
              >
                <BudgetPieChart
                  type="categorywisedata"
                  size={100}
                  data={operationRealisationPieData}
                  title="Réalisation – Opération"
                  description="Pourcentage de la réalisation par département"
                />
              </div>

              <div
                onClick={() =>
                  setOpenChart({
                    data: fonctionnementRealisationPieData,
                    title: "Réalisation – Fonctionnement",
                    description:
                      "Pourcentage de la réalisation par département",
                    type: "categorywisedata",
                    size: 140,
                  })
                }
                className="cursor-pointer rounded-2xl border border-white/20 bg-white/10 backdrop-blur-sm p-4 shadow-sm min-h-[440px]"
              >
                <BudgetPieChart
                  type="categorywisedata"
                  size={100}
                  data={fonctionnementRealisationPieData}
                  title="Réalisation – Fonctionnement"
                  description="Pourcentage de la réalisation par département"
                />
              </div>
            </div>
          </>
        )}
      </div>

      {/* 🔹 MODAL OUTSIDE SCALE (CRITICAL FIX) */}
      <ChartModal
        isOpen={!!openChart}
        onClose={() => setOpenChart(null)}
      >
        {openChart && (
          <BudgetPieChart
            data={openChart.data}
            title={openChart.title}
            description={openChart.description}
            type={openChart.type}
            showDataType={openChart.showDataType}
            size={openChart.size ?? 140}
          />
        )}
      </ChartModal>
    </div>

  );
};

export default CategoryBudget;
